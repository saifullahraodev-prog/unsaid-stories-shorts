// Day 15 remake: acting tool + the extra people and props of the remaining scenes.
import React from "react";
import { BOLD, W } from "./kit";
import { ink } from "./day01-sets";
import { Armband, BandanaBits, BLOOD15, DADNOW15, Dirt15, Face15, FACE, FRIEND15, GLOVE15, Glasses, Knit, Mouth15, Q, RED15, BANDANA, rig15, Vest } from "./day15hl-cast";
import { Stubble } from "./day12-cast";
import { DadR, FriendR, INK, lerp, sm, WARM } from "./day15r-kit";
import { Pt, Solved } from "./rig2";
import { StickRig } from "./rig2-stick";
export type AQ = Q & { hard?: boolean };
type Full = { x: number; y: number; hips: number; chest: number; neck: number; aFF: number; aFB: number; fF: Pt; fB: Pt; hF: Pt; hB: Pt };
const full = (q: Q): Full => { const x = q.x ?? 0; return { x, y: q.y ?? -212, hips: q.hips ?? 0, chest: q.chest ?? 0, neck: q.neck ?? 0, aFF: q.aFF ?? 0, aFB: q.aFB ?? 0, fF: q.fF ?? [x + 16, 0], fB: q.fB ?? [x - 20, 0], hF: q.hF ?? [14, 148], hB: q.hB ?? [-8, 148] }; };
/** keyed acting: every key is a whole pose; feet that change place are lifted, never dragged; hard = arrives fast (a blow) */
export const act = (K: [number, AQ][], t: number): Full => { if (t <= K[0][0]) return full(K[0][1]); for (let i = 0; i < K.length - 1; i++) { const [a, p] = K[i], [b, q] = K[i + 1]; if (t > b) continue; const u = (t - a) / (b - a), k = q.hard ? u * u * u : sm(u), P = full(p), R = full(q), o = {} as Full;
    for (const c of ["x", "y", "hips", "chest", "neck", "aFF", "aFB"] as const) o[c] = lerp(P[c], R[c], k);
    for (const c of ["hF", "hB"] as const) o[c] = [lerp(P[c][0], R[c][0], k), lerp(P[c][1], R[c][1], k)];
    for (const c of ["fF", "fB"] as const) { const d = Math.hypot(P[c][0] - R[c][0], P[c][1] - R[c][1]); o[c] = [lerp(P[c][0], R[c][0], k), lerp(P[c][1], R[c][1], k) - (d > 12 ? Math.min(34, d * 0.3) * Math.sin(Math.PI * k) : 0)]; }
    return o; } return full(K[K.length - 1][1]); };
export const pose = (q: Q): Solved => rig15(full(q));
/** the same pose moved so that the shoulder lands on S */
export const bodyAt = (S: Pt, q: Q): Q => { const s = rig15({ ...full(q), hF: undefined, hB: undefined }).shoulder, f = full(q); return { ...f, x: f.x + S[0] - s[0], y: Math.min(-30, f.y + S[1] - s[1]) }; };
/** the friend with the vest flap: stain 0..1 on his side, flap 0 open .. 1 buckled over it */
export const FriendK: React.FC<{ rig: Solved; face?: Face15; open?: number; wind?: number; stain?: number; flap?: number; item?: React.ReactNode; itemB?: React.ReactNode; dirt?: number }> = ({ rig, face = "grit", open, wind = 0, stain = 0, flap = 1, item, itemB, dirt = 0.8 }) => { const e = FACE[face]; return <StickRig x={0} y={0} look={FRIEND15} rig={rig} eye={e.eye} brow={e.brow} hairD={BANDANA} hairC={RED15} handC={GLOVE15} armF={<Armband />} itemF={item} itemB={itemB}
  torso={<g strokeLinejoin="round"><Vest c="#4a5046" />{(stain > 0 || flap < 1) && <g><path d="M-9,-346 L29,-346 L30,-274 L-9,-274 Z" fill="#747d72" {...ink(2)} /><g opacity={sm(stain * 3)} transform={`translate(12 -308) scale(${0.35 + 0.65 * stain})`}><path d="M-12,-24 C2,-34 18,-22 17,-6 C20,10 14,32 2,32 C-10,34 -20,16 -16,2 C-20,-8 -18,-18 -12,-24 Z" fill={BLOOD15} /><circle cx={2} cy={-6} r={5} fill="#2c0709" /></g>
    <g transform={`translate(-9 0) scale(${lerp(-0.55, 1, flap)} 1)`}><path d="M0,-348 L39,-348 L40,-272 L0,-272 Z" fill="#4a5046" {...ink(2.4)} /><path d="M6,-336 H34 M6,-322 H34" stroke={INK} strokeWidth={1.6} opacity={0.6} /><rect x={8} y={-312} width={24} height={26} rx={2} fill="#3e4339" {...ink(2)} /></g>{flap > 0.97 && <rect x={24} y={-318} width={9} height={16} rx={2} fill="#9aa09a" {...ink(1.8)} />}</g>}</g>}
  head={<g><BandanaBits wind={wind} /><Mouth15 face={face} open={open} /><Dirt15 o={dirt} /></g>} />; };
/** the dad today, without the red scar lines */
export const DadNowR: React.FC<{ rig: Solved; face?: Face15; open?: number; eye?: "open" | "shut"; item?: React.ReactNode; itemB?: React.ReactNode }> = ({ rig, face = "calm", open, eye, item, itemB }) => { const e = FACE[face]; return <StickRig x={0} y={0} look={DADNOW15} rig={rig} eye={eye ?? e.eye} brow={e.brow} itemF={item} itemB={itemB} torso={<Knit />} head={<g><path d="M-36,-452 C-40,-440 -38,-432 -34,-428 C-30,-438 -28,-448 -24,-456 Z" fill="#a9a9ad" /><path d="M-12,-468 Q2,-472 14,-470" stroke="#a9a9ad" strokeWidth={3} fill="none" strokeLinecap="round" /><Stubble /><Glasses /><Mouth15 face={face} open={open} /></g>} />; };
/** the photo, 2004: same two men, same gear as in the film */
export const PhotoR: React.FC<{ x: number; y: number; r?: number; s?: number; id: string }> = ({ x, y, r = 0, s = 1, id }) => { const dad = pose({ hF: [30, 120], hB: [8, 146], neck: -4 }), fr = pose({ hF: [118, -30], hB: [10, 146], neck: -4 });
  return <g transform={`translate(${x} ${y}) rotate(${r}) scale(${s})`} strokeLinejoin="round"><defs><clipPath id={`${id}c`}><rect x={-120} y={-150} width={240} height={250} /></clipPath><linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#d9b98c" /><stop offset="1" stopColor="#efd9ae" /></linearGradient></defs>
    <path d="M-140,-170 L92,-170 L104,-156 L116,-160 L124,-142 L140,-134 L140,160 L-140,160 Z" fill="#f2e9d6" {...ink(4)} /><rect x={-120} y={-150} width={240} height={250} fill={`url(#${id}g)`} {...ink(2.4)} />
    <g clipPath={`url(#${id}c)`}><path d="M-120,20 L-96,-40 L-70,-34 L-66,-80 L-40,-76 L-36,10 L40,14 L52,-60 L84,-54 L90,-20 L120,-14 V100 H-120 Z" fill="#c0a077" opacity={0.7} /><path d="M-120,52 Q0,40 120,54 V100 H-120 Z" fill="#a98a5e" opacity={0.7} />
      <g style={{ filter: "sepia(0.35) saturate(0.9)" }}><g transform="translate(-36 98) scale(0.42)"><DadR rig={dad} face="smile" /></g><g transform="translate(38 98) scale(-0.42 0.42)"><FriendR rig={fr} face="grin" /></g></g></g>
    <rect x={-120} y={-150} width={240} height={250} fill="#a68a5c" opacity={0.12} /><path d="M-140,24 L140,14" stroke="#fff" strokeWidth={3} opacity={0.4} /><text x={44} y={142} textAnchor="middle" fontFamily="Segoe Script, cursive" fontSize={26} fill="#5d4d36">us. '04</text></g>; };
export const Pistol: React.FC = () => <g strokeLinejoin="round"><path d="M-8,-4 L10,-4 L4,26 L-12,24 Z" fill="#2c3034" {...ink(3)} /><path d="M-14,-20 H50 V-4 H-12 Z" fill="#3b4145" {...ink(3)} /><path d="M-10,-17 H46" stroke={WARM} strokeWidth={2.4} opacity={0.6} /></g>;
export const Radio: React.FC<{ on: boolean }> = ({ on }) => <g strokeLinejoin="round"><path d="M10,-34 L16,-104" stroke={INK} strokeWidth={7} strokeLinecap="round" /><rect x={-16} y={-36} width={34} height={62} rx={5} fill="#363c38" {...ink(3.2)} /><path d="M-9,-6 H11 M-9,2 H11 M-9,10 H11" stroke={INK} strokeWidth={2.6} /><circle cx={-6} cy={-25} r={5} fill={on ? "#ff4a3a" : "#5a2420"} {...ink(1.8)} />{on && <circle cx={-6} cy={-25} r={22} fill="#ff4a3a" opacity={0.35} />}</g>;
export const Thumb: React.FC<{ c: string }> = ({ c }) => <g><path d="M-13,-12 Q-20,-34 -9,-42 Q-1,-44 1,-35 L3,-14 Z" fill={c} {...ink(3.4)} /><rect x={-15} y={-16} width={31} height={30} rx={8} fill={c} {...ink(3.4)} /><path d="M0,-6 H15 M0,2 H15 M0,10 H13" stroke="#6a6e74" strokeWidth={2.4} strokeLinecap="round" /></g>;
/** the spoken line as a caption (voices are picked by the owner later) */
export const Say: React.FC<{ t: number; a: number; b: number; y?: number; size?: number; children: string }> = ({ t, a, b, y = 1600, size = 74, children }) => t < a || t > b ? null : <text x={W / 2} y={y} textAnchor="middle" fontFamily={BOLD} fontSize={size * (0.9 + 0.1 * sm((t - a) / 0.1))} fontWeight={800} fill="#fffaf0" stroke="#0c0a0e" strokeWidth={15} paintOrder="stroke" strokeLinejoin="round">{children}</text>;
export const mouth = (t: number, a: number, b: number) => (t > a && t < b ? 0.25 + 0.55 * Math.abs(Math.sin(t * 15)) : 0);
/** glove print / smear */
export const Print: React.FC<{ s?: number }> = ({ s = 1 }) => <g transform={`scale(${s})`} fill="#8a1a1c"><path d="M-20,-6 Q-4,-22 18,-10 Q26,8 14,24 Q-4,32 -20,20 Z" />{[[-20, -34, -14], [-6, -44, -4], [8, -42, 6], [21, -30, 18]].map(([x, y, r], i) => <rect key={i} x={x - 5} y={y - 4} width={10.5} height={30} rx={5} transform={`rotate(${r} ${x} ${y})`} />)}<rect x={-39} y={-6} width={26} height={11} rx={5} transform="rotate(28 -26 0)" /><path d="M-10,22 q-2,40 1,62 q4,6 6,-2 q0,-30 1,-58 Z M6,24 q0,24 2,40 q4,4 5,-2 l0,-40 Z" opacity={0.85} /></g>;
