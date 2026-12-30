// Day 15 ("HE LIED") cast, built on RIG 2 (joint angles, fixed bones, IK-planted hands and feet; owner request 2026-12-29).
// Same look and scale as Days 11/13: a grown man at s = 1 ~490 px (1.75 m).
//   DadY15    the dad as a young soldier: white face, gray-green uniform + vest, helmet with a chin strap, scared
//   Friend15  his best friend: gray face, a RED BANDANA (no helmet), a big red armband, black gloves, a grin;
//             `wound` 0..1 = the dark red stain on his side he hides under his glove
//   DadNow15  the dad today (~45): dark hair with gray temples, glasses, stubble, the old cheek scar, a rust knit sweater
//   Kid15     his son (~6): messy hair, dinosaur pyjamas, a teddy, s 0.55
//   Enemy15   faceless enemy soldiers (Day 11 enemy look)
// A pose is a Q: hip position + spine angles + where the feet stand (planted by IK) + hands (relative to the shoulder, by
// IK) or arm angles. rig15(q) -> Solved, drawn by StickRig with the costume slots.
import React from "react";
import { AbsoluteFill } from "remotion";
import { BOLD } from "./kit";
import { type Eye } from "./day01-cast";
import { HELMET } from "./day08-props";
import { Lit10 } from "./day10-keys";
import { Rifle11, Grenade } from "./day11-props";
import { HERO11, MATE11, ENEMY11, HELMET_HERO, HELMET_EN } from "./day11-cast";
import { Stubble } from "./day12-cast";
import { type Look } from "./people";
import { solvePose, type Contact, type Pose, type Pt, type Solved } from "./rig2";
import { StickRig, type RigSlots } from "./rig2-stick";

const INK = "#121416";
export const RED15 = "#d92b2b", BLOOD15 = "#7d1418", GLOVE15 = "#24272b";
export const DADY15: Look = { ...HERO11, top: "#7f8679", bottom: "#6a7067" };
export const FRIEND15: Look = { ...MATE11, hair: "#2a2622", style: "bald" };
export const DADNOW15: Look = { skin: "#ffffff", hair: "#38363a", style: "short", top: "#a5583e", bottom: "#4b5059", shoe: "#2f3134" };
export const KID15: Look = { skin: "#ffffff", hair: "#3a2f2a", style: "messy", top: "#9cc3e6", bottom: "#86b0d9", shoe: "#e8ecef" };

/* ---------------- poses on Rig 2 ---------------- */
export type Q = { x?: number; y?: number; hips?: number; chest?: number; neck?: number;
  fF?: Pt; fB?: Pt; aFF?: number; aFB?: number;              // planted feet (world, ground 0) + shoe angles (+ toe down, - heel)
  hF?: Pt; hB?: Pt;                                            // hands relative to the shoulder (IK)
  shF?: number; elF?: number; shB?: number; elB?: number;      // or arm angles
  legs?: [number, number, number, number];                    // free legs (hpF, knF, hpB, knB) instead of planted feet
};
export const STAND15: Q = {};
export const rig15 = (q: Q): Solved => {
  const p: Pose = { x: q.x ?? 0, y: q.y ?? -214, hips: q.hips ?? 0, chest: q.chest ?? 0, neck: q.neck ?? 0,
    shF: q.shF ?? 5, elF: q.elF ?? 6, shB: q.shB ?? -2, elB: q.elB ?? 8,
    hpF: q.legs?.[0] ?? 0, knF: q.legs?.[1] ?? 0, ftF: 0, hpB: q.legs?.[2] ?? 0, knB: q.legs?.[3] ?? 0, ftB: 0 };
  const pin = (limb: Contact["limb"], at: Pt, a = 0): Contact => ({ limb, t0: -1, t1: 1, at, a: [a, a] });
  const feet: Contact[] = q.legs ? [] : [pin("footF", q.fF ?? [14, 0], q.aFF ?? 0), pin("footB", q.fB ?? [-18, 0], q.aFB ?? 0)];
  const base = solvePose({ ...p }, feet, 0);
  if (!q.hF && !q.hB) return base;
  const S = base.shoulder, hands: Contact[] = [];
  if (q.hF) hands.push(pin("handF", [S[0] + q.hF[0], S[1] + q.hF[1]]));
  if (q.hB) hands.push(pin("handB", [S[0] + q.hB[0], S[1] + q.hB[1]]));
  return solvePose({ ...p }, [...feet, ...hands], 0);
};

/* ---------------- faces (head frame: eyes ~(24,-444) and (44,-442)) ---------------- */
export type Face15 = "fear" | "shout" | "calm" | "pain" | "grin" | "grit" | "relief" | "sad" | "ask" | "weak" | "smile";
export const FACE: Record<Face15, { eye: Eye; brow: number }> = {
  fear: { eye: "wide", brow: 1 }, shout: { eye: "open", brow: -1 }, calm: { eye: "open", brow: 0 }, pain: { eye: "shut", brow: 1 }, grin: { eye: "open", brow: -0.4 },
  grit: { eye: "open", brow: 0.6 }, relief: { eye: "shut", brow: 0.3 }, sad: { eye: "down", brow: 0.9 }, ask: { eye: "open", brow: 0.6 }, weak: { eye: "down", brow: 0.4 }, smile: { eye: "soft", brow: 0.2 },
};
export const Mouth15: React.FC<{ face: Face15; open?: number }> = ({ face, open = 0 }) => {
  const o = Math.max(open, face === "shout" ? 1 : 0);
  if (o > 0.15 && face !== "grit" && face !== "grin") return <path d={`M24,-424 Q33,-426 42,-424 Q41,${-424 + 16 * o} 33,${-423 + 17 * o} Q25,${-424 + 16 * o} 24,-424 Z`} fill="#2a2d31" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />;
  switch (face) {
    case "fear": return <ellipse cx={33} cy={-420} rx={5} ry={6.5} fill="#2a2d31" stroke={INK} strokeWidth={2.4} />;
    case "grin": return <path d="M20,-426 Q33,-426 46,-428 Q42,-410 32,-410 Q22,-412 20,-426 Z" fill="#ffffff" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />;
    case "grit": return <g><path d="M21,-424 L45,-426 L44,-415 L22,-414 Z" fill="#ffffff" stroke={INK} strokeWidth={2.6} strokeLinejoin="round" /><path d="M22,-419 L44,-420 M29,-424 L29,-414 M36,-425 L36,-415" stroke={INK} strokeWidth={1.6} /></g>;
    case "relief": case "calm": case "smile": return <path d="M24,-422 Q33,-414 42,-422" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
    case "sad": case "weak": return <path d="M26,-416 Q33,-421 40,-416" stroke={INK} strokeWidth={3.2} fill="none" strokeLinecap="round" />;
    case "pain": return <path d="M24,-418 Q30,-424 34,-419 Q38,-424 43,-418" stroke={INK} strokeWidth={3} fill="none" strokeLinecap="round" />;
    case "ask": return <ellipse cx={33} cy={-419} rx={4} ry={4.5} fill="#2a2d31" stroke={INK} strokeWidth={2.2} />;
    default: return null;
  }
};
const Sweat: React.FC<{ t: number }> = ({ t }) => <g>{[0, 1].map((k) => { const u = ((t * 0.6 + k * 0.5) % 1); return <path key={k} d={`M${-8 + k * 58},${-462 + u * 34} q4,6 0,9 q-4,-3 0,-9 Z`} fill="#cfe4f7" stroke={INK} strokeWidth={1.4} opacity={1 - u} />; })}</g>;
export const Dirt15: React.FC<{ o: number }> = ({ o }) => <g opacity={0.5 * o} fill="#5a4a3a">{[[-20, -456, 8], [10, -404, 7], [48, -456, 5], [-34, -426, 6]].map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r} />)}</g>;
const CheekScar: React.FC = () => <path d="M50,-440 L60,-416 M50,-432 L58,-434 M53,-424 L61,-426" stroke="#c98a8a" strokeWidth={3} strokeLinecap="round" />;
export const Glasses: React.FC = () => <g fill="none" stroke={INK} strokeWidth={3.2}><circle cx={24} cy={-444} r={12} fill="#ffffff" fillOpacity={0.12} /><circle cx={46} cy={-442} r={11} fill="#ffffff" fillOpacity={0.12} /><path d="M36,-445 L35,-445 M12,-446 L-24,-452" strokeLinecap="round" /></g>;

/* ---------------- costume pieces ---------------- */
/** the bandana: a red cloth wrapped tight over the crown, knotted at the back with two tails */
export const BANDANA = "M-46,-446 C-50,-488 -16,-500 12,-498 C40,-496 56,-480 52,-454 C30,-462 6,-464 -18,-458 C-30,-454 -40,-448 -46,-446 Z";
export const BandanaBits: React.FC<{ wind?: number }> = ({ wind = 0 }) => <g>
  <path d="M-46,-446 C-42,-440 -40,-434 -40,-428 C-46,-424 -50,-432 -48,-440" fill="#2a2622" stroke={INK} strokeWidth={2.4} />
  <circle cx={-46} cy={-462} r={8} fill={RED15} stroke={INK} strokeWidth={2.6} />
  <path d={`M-50,-466 Q${-76 - 6 * wind},${-470 + 10 * wind} ${-84 - 8 * wind},${-452 + 6 * wind} L${-72 - 6 * wind},${-448 + 4 * wind} Q-62,-458 -50,-458 Z`} fill={RED15} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />
  <path d={`M-50,-460 Q${-70 - 4 * wind},${-450 + 8 * wind} ${-72 - 6 * wind},${-430 + 6 * wind} L${-62 - 4 * wind},${-430 + 4 * wind} Q-58,-448 -46,-456 Z`} fill="#b81f22" stroke={INK} strokeWidth={2.4} strokeLinejoin="round" />
  {[[-20, -486], [10, -490], [32, -478]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={3} fill="#ffffff" opacity={0.55} />)}
</g>;
const ChinStrap: React.FC = () => <path d="M-44,-438 Q-12,-394 34,-400" stroke="#2f322a" strokeWidth={3.6} fill="none" />;
/** vest plate on the chest (upper-body frame) */
export const Vest: React.FC<{ c: string }> = ({ c }) => <g><path d="M-26,-380 L28,-380 L30,-282 L-28,-282 Z" fill={c} stroke={INK} strokeWidth={2.6} strokeLinejoin="round" />{[-16, 2, 18].map((x) => <rect key={x} x={x - 6} y={-326} width={12} height={16} rx={2} fill="#3e4339" stroke={INK} strokeWidth={1.8} />)}</g>;
/** the hidden wound: a dark red stain on his side (ribs), spreading with `o` */
export const Wound15: React.FC<{ o: number }> = ({ o }) => o > 0 ? <g opacity={Math.min(1, o * 1.5)}>
  <path d={`M-10,-332 C${-30 - 14 * o},-322 ${-26 - 16 * o},${-276 + 20 * o} -6,${-268 + 24 * o} C${14 + 10 * o},${-262 + 20 * o} ${22 + 8 * o},-300 12,-326 C4,-338 -2,-338 -10,-332 Z`} fill={BLOOD15} stroke="#4a0b0e" strokeWidth={2} />
  <path d="M-4,-318 C-10,-306 -6,-296 2,-292" stroke="#b02a2e" strokeWidth={3} fill="none" opacity={0.7} />
</g> : null;
/** the big red armband (upper-arm frame: +x runs down the arm from the shoulder) */
export const Armband: React.FC = () => <g><rect x={20} y={-17} width={34} height={34} rx={5} fill={RED15} stroke={INK} strokeWidth={2.8} /><path d="M29,-14 L29,14" stroke="#ff8a8a" strokeWidth={2.6} opacity={0.6} /></g>;
export const Knit: React.FC = () => <g><path d="M-22,-392 Q2,-378 26,-392 L26,-384 Q2,-370 -22,-384 Z" fill="#8f4934" stroke={INK} strokeWidth={2.4} />{[-12, 2, 16].map((x) => <path key={x} d={`M${x},-360 L${x},-252`} stroke="#8f4934" strokeWidth={2.4} opacity={0.6} />)}<path d="M-22,-250 L24,-250" stroke="#8f4934" strokeWidth={6} /></g>;
const Dino: React.FC = () => <g transform="translate(2 -318) scale(0.9)"><path d="M-16,8 C-18,-6 -6,-12 4,-10 L10,-22 Q18,-24 20,-16 L14,-8 C20,-2 18,8 12,10 L12,16 L6,16 L6,10 L-6,10 L-6,16 L-12,16 L-12,10 Q-22,12 -26,4 Z" fill="#6fbf73" stroke={INK} strokeWidth={2} strokeLinejoin="round" /><circle cx={14} cy={-17} r={1.6} fill={INK} /></g>;
export const Teddy: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`}><circle cx={0} cy={18} r={20} fill="#b58457" stroke={INK} strokeWidth={3} /><circle cx={2} cy={-12} r={15} fill="#b58457" stroke={INK} strokeWidth={3} />{[-10, 12].map((x) => <circle key={x} cx={x} cy={-25} r={6} fill="#b58457" stroke={INK} strokeWidth={2.6} />)}<circle cx={8} cy={-10} r={2} fill={INK} /><circle cx={-2} cy={-11} r={2} fill={INK} /><ellipse cx={4} cy={-4} rx={5} ry={3.5} fill="#e2c49a" /></g>;

/* ---------------- the figures ---------------- */
type FigP = { x: number; y: number; s?: number; flip?: boolean; q?: Q; rig?: Solved; face?: Face15; open?: number; t?: number; dirt?: number; eye?: Eye; itemF?: React.ReactNode; itemB?: React.ReactNode; itemBehind?: React.ReactNode };
const Flip: React.FC<{ on?: boolean; x: number; children: React.ReactNode }> = ({ on, x, children }) => on ? <g transform={`translate(${2 * x} 0) scale(-1 1)`}>{children}</g> : <>{children}</>;
const draw = (p: FigP, look: Look, slots: RigSlots) => {
  const f = FACE[p.face ?? "calm"], r = p.rig ?? rig15(p.q ?? STAND15);
  return <Flip on={p.flip} x={p.x}><StickRig x={p.x} y={p.y} s={p.s} look={look} rig={r} eye={p.eye ?? f.eye} brow={f.brow} itemF={p.itemF} itemB={p.itemB} itemBehind={p.itemBehind} {...slots} /></Flip>;
};
export const DadY15: React.FC<FigP> = (p) => draw({ face: "fear", ...p }, DADY15, { hairD: HELMET, hairC: HELMET_HERO, torso: <Vest c="#5d6456" />,
  head: <g><ChinStrap /><Mouth15 face={p.face ?? "fear"} open={p.open} />{(p.face ?? "fear") === "fear" && <Sweat t={p.t ?? 0} />}{(p.dirt ?? 0) > 0 && <Dirt15 o={p.dirt!} />}</g> });
export const Friend15: React.FC<FigP & { wound?: number; wind?: number }> = ({ wound = 0, wind = 0, ...p }) => draw({ face: "grin", ...p }, FRIEND15, { hairD: BANDANA, hairC: RED15, handC: GLOVE15, armF: <Armband />,
  torso: <g><Vest c="#4a5046" /><Wound15 o={wound} /></g>,
  head: <g><BandanaBits wind={wind} /><Mouth15 face={p.face ?? "grin"} open={p.open} />{(p.dirt ?? 0) > 0 && <Dirt15 o={p.dirt!} />}</g> });
export const DadNow15: React.FC<FigP> = (p) => draw({ face: "calm", ...p }, DADNOW15, { torso: <Knit />,
  head: <g><path d="M-36,-452 C-40,-440 -38,-432 -34,-428 C-30,-438 -28,-448 -24,-456 Z" fill="#a9a9ad" /><path d="M-12,-468 Q2,-472 14,-470" stroke="#a9a9ad" strokeWidth={3} fill="none" strokeLinecap="round" /><Stubble /><CheekScar /><Glasses /><Mouth15 face={p.face ?? "calm"} open={p.open} /></g> });
export const Kid15: React.FC<FigP> = ({ s = 0.62, ...p }) => draw({ face: "ask", ...p, s }, KID15, { torso: <Dino />, head: <Mouth15 face={p.face ?? "ask"} open={p.open} /> });
export const Enemy15: React.FC<FigP> = (p) => draw({ ...p, eye: "none" }, ENEMY11, { hairD: HELMET_EN, hairC: "#26292c", torso: <Vest c="#25282b" />,
  head: <g fill="#9aa1a8" opacity={0.55}><circle cx={24} cy={-444} r={3.2} /><circle cx={44} cy={-442} r={3.2} /></g> });

/* ---------------- props ---------------- */
/** the AR: the Day 11 rifle; origin = the grip, so it sits straight in the front hand */
export const Rifle15 = Rifle11;
export { Grenade };
/** the RPG, origin = the rear grip (front hand). The tube runs along +x; back hand on the front grip at (69, 0). fire 0..1 */
export const Rpg15: React.FC<{ r?: number; loaded?: boolean; fire?: number }> = ({ r = 0, loaded = true, fire = 0 }) => (
  <g transform={`rotate(${r}) translate(20 -40)`}>
    {fire > 0 && <g opacity={fire}><path d="M-150,0 L-330,-60 L-360,0 L-330,60 Z" fill="#ffd27a" opacity={0.85} /><circle cx={-190} cy={0} r={70} fill="#d8d4ce" opacity={0.7} /></g>}
    <rect x={-150} y={-14} width={300} height={28} rx={6} fill="#4a5141" stroke={INK} strokeWidth={4} />
    <rect x={-160} y={-18} width={26} height={36} rx={4} fill="#2f342b" stroke={INK} strokeWidth={3.5} />
    <rect x={-30} y={14} width={20} height={34} rx={4} fill="#2f342b" stroke={INK} strokeWidth={3} />
    <rect x={40} y={14} width={18} height={30} rx={4} fill="#2f342b" stroke={INK} strokeWidth={3} />
    <rect x={-10} y={-36} width={40} height={22} rx={3} fill="#2f342b" stroke={INK} strokeWidth={3} />
    {loaded && <g><path d="M150,-12 L170,-26 L250,-26 Q296,0 250,26 L170,26 L150,12 Z" fill="#6b7360" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M200,-26 L200,26" stroke={INK} strokeWidth={3} /></g>}
    {fire > 0 && <circle cx={170} cy={0} r={46 * fire} fill="#fff4c8" opacity={fire} />}
  </g>
);
/** the rocket in flight (nose +x) with a smoke trail */
export const Rocket15: React.FC<{ x: number; y: number; r?: number; s?: number; trail?: number }> = ({ x, y, r = 0, s = 1, trail = 600 }) => (
  <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
    {Array.from({ length: Math.max(12, Math.round(trail / 30)) }).map((_, i, A) => { const u = (i + 1) / A.length; return <circle key={i} cx={-60 - trail * u} cy={6 * Math.sin(i * 1.7) * u} r={10 + 34 * u} fill="#cfc6bc" opacity={0.5 * (1 - u * 0.8)} />; })}
    <path d="M-60,0 L-110,-14 L-110,14 Z" fill="#ffcf6a" />
    <path d="M-50,-12 L-30,-24 L50,-24 Q96,0 50,24 L-30,24 L-50,12 Z" fill="#6b7360" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
  </g>
);

/* ---------------- poses (Q) ---------------- */
export const Q_AIM: Q = { hips: 4, chest: 4, hF: [64, 50], hB: [132, 38], fF: [40, 0], fB: [-40, 0], aFB: 10 };
export const Q_RPG: Q = { y: -112, hips: 6, chest: 2, hF: [40, 14], hB: [109, 14], fF: [70, 0], fB: [-112, -4], aFB: 62 };     // kneeling, tube on the shoulder
export const Q_PINNED: Q = { y: -104, hips: -14, chest: 18, neck: 10, fF: [92, 0], fB: [70, 0], aFF: -20, hF: [60, 70], hB: [80, 40] };   // huddled down
export const Q_THROW: Q = { hips: -10, chest: -8, neck: -6, hB: [-96, -40], hF: [84, 50], fF: [56, 0], fB: [-60, 0], aFB: 16 };
export const Q_HIDE: Q = { hips: 6, chest: 6, neck: 4, hF: [8, 62], fF: [30, 0], fB: [-36, 0] };                               // glove pressed on his side
export const Q_RUN: Q = { y: -204, hips: 14, chest: 4, fF: [56, 0], fB: [-96, -86], aFB: 60, shF: -40, elF: 80, shB: 50, elB: 70 };
export const Q_SLUMP: Q = { x: -10, y: -26, hips: -22, chest: -6, neck: 26, fF: [200, -2], fB: [184, 0], aFF: -50, aFB: -40, hF: [70, 230], hB: [-20, 240] };
export const Q_PHOTO: Q = { neck: 16, chest: 4, hF: [64, 62], hB: [84, 56] };
export const Q_KID_PHOTO: Q = { neck: 10, hF: [66, 46], hB: [80, 40] };

/* ---------------- the faded photo: the two of them, friend's arm round the dad, both grinning ---------------- */
export const Photo15: React.FC<{ x: number; y: number; r?: number; s?: number; fade?: number; id?: string }> = ({ x, y, r = 0, s = 1, fade = 1, id = "ph" }) => {
  const dad = rig15({ hF: [30, 120], hB: [8, 150], neck: -4 }), fr = rig15({ hF: [170, -10], hB: [10, 150], neck: -4 });
  return (
    <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`}>
      <defs><clipPath id={`${id}c`}><rect x={-120} y={-150} width={240} height={250} /></clipPath>
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#ece0c2" /><stop offset="1" stopColor="#c4ad84" /></linearGradient></defs>
      {/* paper with a torn top-right corner */}
      <path d="M-140,-170 L92,-170 L104,-156 L116,-160 L124,-142 L140,-134 L140,160 L-140,160 Z" fill="#f2e9d6" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-120} y={-150} width={240} height={250} fill={`url(#${id}g)`} stroke={INK} strokeWidth={2.4} />
      <g clipPath={`url(#${id}c)`}>
        <path d="M-120,40 Q0,30 120,44 L120,100 L-120,100 Z" fill="#b39a6c" opacity={0.5} />
        <g style={{ filter: `sepia(${0.6 * fade}) saturate(${1 - 0.25 * fade}) contrast(0.92)` }}>
          <DadY15 x={-30} y={96} s={0.36} rig={dad} face="smile" />
          <Friend15 x={26} y={96} s={0.36} rig={fr} face="grin" flip />
        </g>
      </g>
      <rect x={-120} y={-150} width={240} height={250} fill="#a68a5c" opacity={0.2 * fade} />
      {[[-90, -120], [70, 60], [96, -96]].map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={18 + i * 6} fill="#8a7550" opacity={0.13 * fade} />)}
      <path d="M-140,24 L140,14" stroke="#ffffff" strokeWidth={3} opacity={0.5 * fade} /><path d="M-140,26 L140,16" stroke="#9c8862" strokeWidth={1.6} opacity={0.7 * fade} />
      <text x={0} y={140} textAnchor="middle" fontFamily="Segoe Script, cursive" fontSize={20} fill="#6d5d45" opacity={0.85}>us. '04</text>
    </g>
  );
};

/* ---------------- cast sheet ---------------- */
export const D15CS_W = 3200, D15CS_H = 1560;
const NIGHT = { rim: "#ffae6a", shade: "#1d2c4a" }, HOME = { rim: "#ffd59a", shade: "#3b2c24" };
const Head: React.FC<{ x: number; y: number; name: string; id: string; warm?: boolean; children: React.ReactNode }> = ({ x, y, name, id, warm, children }) => (
  <g transform={`translate(${x} ${y})`}><defs><clipPath id={`hc${id}`}><rect width={300} height={330} rx={16} /></clipPath></defs><rect width={300} height={330} rx={16} fill={warm ? "#4a3a30" : "#2f3747"} />
    <g clipPath={`url(#hc${id})`}><g transform="translate(110 1195) scale(2.3)">{children}</g></g>
    <text x={150} y={372} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={26} fill="#dfe2e4">{name}</text></g>
);
export const Day15CastSheet: React.FC = () => {
  const F = 1380;
  const L = (id: string, el: React.ReactNode, warm?: boolean) => <Lit10 id={id} dir={[1, -0.5]} {...(warm ? HOME : NIGHT)} u={1} rimS={0.35} shadeO={0.35} bloom={0.12}>{el}</Lit10>;
  const X = (i: number) => 150 + i * 318;
  return (
    <AbsoluteFill style={{ background: "#232833" }}><svg viewBox={`0 0 ${D15CS_W} ${D15CS_H}`} width="100%" height="100%" shapeRendering="geometricPrecision">
      <defs><linearGradient id="csbg15" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#151b26" /><stop offset="1" stopColor="#3a3f4a" /></linearGradient></defs>
      <rect width={D15CS_W} height={F} fill="url(#csbg15)" /><rect y={F} width={D15CS_W} height={D15CS_H - F} fill="#2c2f34" />
      <text x={40} y={58} fontFamily={BOLD} fontWeight={800} fontSize={36} fill="#f1f3f4">Day 15 · HE LIED · cast v2 on Rig 2 (top: faces, close · bottom: real size)</text>
      <Head x={40} y={90} id="h0" name="Dad (young), afraid">{L("hf0", <DadY15 x={0} y={0} face="fear" t={0.4} dirt={0.6} />)}</Head>
      <Head x={370} y={90} id="h1" name="Friend, grinning">{L("hf1", <Friend15 x={0} y={0} face="grin" dirt={0.4} />)}</Head>
      <Head x={700} y={90} id="h2" name="Friend: 'Keep running!'">{L("hf2", <Friend15 x={0} y={0} face="grit" dirt={0.6} />)}</Head>
      <Head x={1030} y={90} id="h3" name="Friend, the last nod">{L("hf3", <Friend15 x={0} y={0} face="weak" dirt={0.8} q={{ neck: 14 }} />)}</Head>
      <Head x={1360} y={90} id="h4" name="Dad now" warm>{L("hf4", <DadNow15 x={0} y={0} face="sad" />, true)}</Head>
      <Head x={1690} y={90} id="h5" name="Kid: 'Who is this?'" warm>{L("hf5", <Kid15 x={0} y={0} s={1} face="ask" />, true)}</Head>
      <g transform="translate(2020 90)"><rect width={300} height={330} rx={16} fill="#4a3a30" /><Photo15 x={150} y={172} s={0.85} id="csph" /><text x={150} y={372} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={26} fill="#dfe2e4">The faded photo</text></g>
      <g transform="translate(2360 60)"><Photo15 x={380} y={210} s={1.35} id="csph2" r={-3} /></g>
      {[
        ["Dad pinned", L("b0", <DadY15 x={X(0)} y={F} q={Q_PINNED} face="fear" t={0.2} dirt={0.6} />)],
        ["Friend: RPG", L("b1", <Friend15 x={X(1)} y={F} q={Q_RPG} face="shout" itemF={<Rpg15 />} />)],
        ["Friend: AR bursts", L("b2", <Friend15 x={X(2)} y={F} q={Q_AIM} face="shout" itemF={<Rifle15 r={-7} fire={1} />} />)],
        ["Friend: grenade", L("b3", <Friend15 x={X(3)} y={F} q={Q_THROW} face="grin" itemB={<Grenade x={0} y={-6} s={1} pin={false} />} />)],
        ["Friend: hiding it", L("b4", <Friend15 x={X(4)} y={F} q={Q_HIDE} face="grit" wound={0.15} />)],
        ["Friend: the reveal", L("b5", <Friend15 x={X(5) - 40} y={F} q={Q_SLUMP} face="weak" wound={1} dirt={0.8} />)],
        ["Dad (young), running", L("b6", <DadY15 x={X(6)} y={F} q={Q_RUN} face="fear" dirt={0.8} />)],
        ["Dad now", L("b7", <DadNow15 x={X(7) + 20} y={F} q={Q_PHOTO} face="sad" itemF={<Photo15 x={14} y={-16} s={0.22} id="b7p" />} />, true)],
        ["Kid (~6)", L("b8", <Kid15 x={X(8) + 20} y={F} q={Q_KID_PHOTO} face="ask" itemF={<Photo15 x={14} y={-14} s={0.36} id="b8p" />} />, true)],
        ["Enemy", L("b9", <Enemy15 x={X(9) + 40} y={F} flip q={Q_AIM} itemF={<Rifle15 r={-7} />} />)],
      ].map(([name, el], i) => <g key={i}>{el}<text x={X(i) + [0, 20, 40, 0, 0, 60, 0, 30, 20, 20][i]} y={1460} textAnchor="middle" fontFamily={BOLD} fontWeight={800} fontSize={24} fill="#dfe2e4">{name as string}</text></g>)}
      {L("bt", <g transform={`translate(${X(8) + 100} ${F - 26}) rotate(18)`}><Teddy s={0.9} /></g>, true)}
    </svg></AbsoluteFill>
  );
};
