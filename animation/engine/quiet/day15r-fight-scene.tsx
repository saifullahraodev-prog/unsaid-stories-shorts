// Day 15 remake, TEST SCENE: the five shots of the entry (see day15r-fight.ts for the timeline). 60 fps, story at 30.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink } from "./day01-sets";
import { Burst, CastSh, DuDefs, Puff } from "./day13-duel-scene";
import { Shot } from "./day13-cover-scene";
import { Boom } from "./day13-nade-scene";

import { Fighter } from "./day13-duel";
import { headPt, Pt } from "./rig2";
import { AK, Barrier, c01, DadR, edge, FoeR, FriendR, gunAt, INK, Knife, lerp, Lit, M4, muz15, Rise, Rocket, sm, Street, Tank04, Tube, WARM, Wreck } from "./day15r-kit";
import { blown, BOOM, BOOM2, BUTT, CE, CF, cover, CUT_B, CUT_C, CUT_D, CUT_E, dadPit, FIGHT_S, FIRE, FIST, flash, friendE, HITS15, IN, knifeman, looking, rifleman, second, runner, shooter, SLAM, SLASH, storyE, THROW15, wrist, WX15 } from "./day15r-fight";
type Place = { x: number; y: number; s: number; flip?: boolean };
export const pt = (p: Place, a: Pt): Pt => [p.x + (p.flip ? -1 : 1) * p.s * a[0], p.y + p.s * a[1]];
export const tf = (p: Place) => `translate(${p.x} ${p.y}) scale(${p.flip ? -p.s : p.s} ${p.s})`;
/** a place in the back layer (p = 0.8), as seen from the cast layer: tracers and flashes must start at the gun that is drawn */
export const b2c = (c: { s: number; cx: number }, p: Place): Place => { const z = 1 + (c.s - 1) * 0.8; return { x: (z * p.x + c.cx * (c.s - 0.8 * z)) / c.s, y: (z * p.y) / c.s, s: (p.s * z) / c.s, flip: p.flip }; };
export const shake = (T: number, hits: [number, number][]): Pt => { let x = 0, y = 0; for (const [a, v] of hits) { const u = T - a; if (u < 0 || u > 0.6) continue; const k = v * Math.exp(-u * 8); x += k * Math.sin(u * 95); y += k * Math.cos(u * 81) * 0.8; } return [x, y]; };
const Held: React.FC<{ f: Fighter; el: React.ReactNode }> = ({ f, el }) => <g transform={`translate(${f.gun.x} ${f.gun.y}) rotate(${f.gun.r})`}>{el}</g>;
const item = (f: Fighter, el: React.ReactNode) => (f.free ? null : gunAt(f.gun.r, el));
export const Fl: React.FC<{ p: Place; f: Fighter; k: number }> = ({ p, f, k }) => { if (k <= 0) return null; const m = pt(p, muz15(f)), a = p.flip ? 180 - f.gun.r : f.gun.r, z = p.s * (0.7 + 0.5 * k); return <g><circle cx={m[0]} cy={m[1]} r={230 * p.s} fill="url(#r15sun)" opacity={0.6 * k} /><g transform={`translate(${m}) rotate(${a}) scale(${z})`} strokeLinejoin="round"><path d="M-6,-10 L16,-40 L30,-15 L62,-30 L66,-10 L122,0 L66,11 L62,31 L30,15 L16,40 L-6,10 Z" fill="#ffb24a" stroke={INK} strokeWidth={5} /><path d="M0,-6 L38,-9 L86,0 L38,9 L0,6 Z" fill="#fff6d8" /></g></g>; };
export const Frame: React.FC<{ children: React.ReactNode }> = ({ children }) => <AbsoluteFill style={{ background: "#17122c" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%"><DuDefs />{children}</svg></AbsoluteFill>;
export const Foe: React.FC<{ p: Place; f: Fighter; id: string; far?: boolean; hit?: number; el?: React.ReactNode; z: number }> = ({ p, f, id, far, hit, el = <AK />, z }) => <g><g transform={tf(p)}>{f.free && <Held f={f} el={el} />}<Lit id={id} s={p.s * z} far={far} dir={[p.flip ? -0.78 : 0.78, -0.55]}><FoeR rig={f.rig} item={item(f, el)} hit={hit} /></Lit></g></g>;
/** the hole in the road where Dad is stuck: back wall, floor, then (after him) the near lip and the slab on his legs */
export const PitBack: React.FC = () => <g strokeLinejoin="round"><path d="M-430,-14 L-300,-40 L-120,-30 L60,-46 L240,-30 L390,-40 L470,-8 L440,130 H-400 Z" fill="#120e14" {...ink(6)} /><path d="M-300,-36 L-120,-26 L60,-42 L240,-26 L390,-36" stroke={WARM} strokeWidth={5} fill="none" opacity={0.7} /></g>;
export const Slab: React.FC<{ x: number; y: number }> = ({ x, y }) => <g transform={`translate(${x} ${y}) rotate(-7)`} strokeLinejoin="round"><path d="M-40,-40 L180,-54 L300,-34 L292,34 L20,40 L-58,8 Z" fill="#7b6d72" {...ink(6)} /><path d="M-58,8 L20,14 L296,8 L292,34 L20,40 Z" fill="#524750" {...ink(4)} /><path d="M-40,-38 L180,-52 L300,-32" stroke={WARM} strokeWidth={5} fill="none" opacity={0.8} /><path d="M296,-14 q46,-8 60,-44 M294,6 q50,8 76,-14" stroke={INK} strokeWidth={7} fill="none" /><path d="M60,-40 l18,30 l-14,24 M190,-44 l-10,34" stroke={INK} strokeWidth={4} fill="none" opacity={0.6} /></g>;
export const PitFront: React.FC = () => <g strokeLinejoin="round"><path d="M-520,240 L-470,60 L-380,34 L-290,66 L-160,48 L-20,76 L120,54 L250,74 L360,44 L470,58 L540,240 Z" fill="#54444e" {...ink(6)} /><path d="M-470,64 L-380,38 L-290,70 L-160,52 L-20,80 L120,58 L250,78 L360,48 L470,62" stroke={WARM} strokeWidth={5} fill="none" opacity={0.75} /><path d="M-300,110 l60,26 l-20,40 M60,110 l70,20 M280,112 l-30,44" stroke={INK} strokeWidth={4} fill="none" opacity={0.5} /></g>;

/* ================= A: the broken upstairs room ================= */
export const ShotA: React.FC<{ t0?: number }> = ({ t0 = 0 }) => { const f = useCurrentFrame() / 2 + t0 * 30, T = f / 30, w = shooter(T), k = sm(T / 1.2), sk = shake(T, [[FIRE, 26]]), fire = c01(1 - (T - FIRE) / 0.12) * (T >= FIRE ? 1 : 0), u = T - FIRE, tip = pt({ x: 0, y: 0, s: 1 }, [w.gun.x, w.gun.y]);
  const rx = tip[0] + 180 + 3300 * u, ry = tip[1] - 10 + 3300 * u * Math.tan((9 * Math.PI) / 180);
  const room = <g strokeLinejoin="round">
    <path fillRule="evenodd" d="M-1400,-1500 H1400 V700 H-1400 Z M-250,-96 L-274,-250 L-236,-380 L-262,-560 L-286,-760 L-190,-930 L-20,-990 L70,-950 L210,-1004 L380,-966 L470,-996 L1400,-980 V-60 L420,-70 L330,-104 L240,-84 L120,-112 L-40,-90 L-140,-110 Z" fill="#2b2230" {...ink(7)} />
    <path d="M-250,-96 L-274,-250 L-236,-380 L-262,-560 L-286,-760 L-190,-930 L-20,-990 L70,-950 L210,-1004 L380,-966 L470,-996" stroke={WARM} strokeWidth={6} fill="none" opacity={0.55} transform="translate(5 6)" /><path d="M-250,-96 L-140,-110 L-40,-90 L120,-112 L240,-84 L330,-104 L420,-70 L800,-64" stroke={WARM} strokeWidth={7} fill="none" opacity={0.9} />
    {[[-420, -420], [-380, -250], [-430, -600]].map(([x, y], i) => <g key={i}><path d={`M${x},${y} h74 v26 h-74 Z M${x + 30},${y + 30} h74 v26 h-74 Z`} fill="#4a3840" {...ink(3.5)} /></g>)}<path d="M-60,-986 q10,60 -16,110 M100,-960 q-4,50 22,84 M230,-1000 q20,46 6,96" stroke={INK} strokeWidth={6} fill="none" />
    <path d={edge(17, 4, 5, 90)} fill="#3a2d38" {...ink(6)} /><path d={edge(17, 9, 5, 90)} fill="none" stroke={WARM} strokeWidth={4} opacity={0.4} /><path d="M-20,8 L560,8 L300,190 L-420,190 Z" fill={WARM} opacity={0.16} />
    {[[250, 4, 30], [310, 12, 22], [-330, 8, 26], [430, 10, 34]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${i * 23})`}><rect x={-r} y={-r * 0.7} width={r * 2} height={r * 1.1} fill="#5a454c" {...ink(4)} /></g>)}
    {u > 0 && Array.from({ length: 9 }, (_, i) => <circle key={i} cx={w.gun.x - 230 - (120 + 70 * i) * (1 - Math.exp(-u * 7)) + 20 * Math.sin(i * 2.1)} cy={w.gun.y - 20 + 60 * Math.sin(i * 1.7) * c01(u * 5) - 40 * u} r={(50 + 16 * (i % 4)) * (0.5 + 1.1 * c01(u * 4))} fill="#b39a96" opacity={0.42} filter="url(#dusoft)" />)}
    <CastSh x={w.rig.hip[0]} w={90} /><Lit id="a" s={1.2}><FriendR rig={w.rig} face={T > 0.8 ? "grit" : "shout"} wind={1} item={gunAt(w.gun.r, <Tube fire={fire} />)} /></Lit>
    {u > 0 && u < 0.4 && <Rocket x={rx} y={ry} r={9} s={0.9} />}{u > 0 && <Burst x={w.gun.x + 190} y={w.gun.y - 10} u={u} r={80} c="#ffe2b0" seed={4} n={8} />}</g>;
  const cam = { s: lerp(1.16, 1.34, k), cx: lerp(-30, 90, k), cy: 0 };
  return <Frame><Street id="a" cam={cam} f={f} sets={0} fg={-1} floor={1440} bare sk={sk} sunX={210} flashO={0.5 * fire} back={<g transform="translate(440 -150) scale(0.24)"><Tank04 f={f} aim={-1 + 3 * sm(T)} /></g>} over={room} /></Frame>; };

/* ================= B: the tank takes aim at Dad; the rocket gets there first ================= */
const TK: Place = { x: 330, y: -128, s: 0.44 };
export const ShotB: React.FC<{ t0?: number }> = ({ t0 = CUT_B }) => { const f = useCurrentFrame() / 2 + t0 * 30, T = f / 30, u = T - BOOM, on = u >= 0, hit: Pt = pt(TK, [-180, -470]), R0: Pt = [-900, -760], rk = c01((T - 1.98) / (BOOM - 1.98)), rp: Pt = [lerp(R0[0], hit[0], rk), lerp(R0[1], hit[1], rk)], ra = (Math.atan2(hit[1] - R0[1], hit[0] - R0[0]) * 180) / Math.PI;
  const aim = on ? 9 : lerp(1, 9, sm((T - CUT_B) / 0.42)), tu = Math.max(0, u - 0.03), ty = Math.min(-1750 * tu + 1650 * tu * tu, 330), ta = Math.min(tu, 1.224) * 154, tx = 1000 * Math.min(tu, 1.224);
  const fr = T < 2.0 ? 0 : 1, dk = on ? sm(u / 0.08) : 0, dn = sm((u - 0.5) / 0.4), mx = (a: Pt, b: Pt, c: Pt): Pt => [lerp(lerp(a[0], b[0], dk), c[0], dn), lerp(lerp(a[1], b[1], dk), c[1], dn)], tr = on ? 0 : 3 * Math.sin(T * 60), dad = dadPit({ hips: lerp(-52 - 14 * dk, -46, dn), chest: lerp(-6, 6, dn), neck: lerp(14, -4, dn), hF: mx([70, -120 + tr], [-120, -250], [-110, -30]), hB: mx([96, -100 - tr], [-90, -270], [30, -66]) }), z = 1.0;
  const mans = [{ x: -760, seed: 0, sh: 1.0 }, { x: -520, seed: 1, sh: 1.0 }].map((m, i) => { if (!on) { const r = rifleman({ shots: [1.7 + i * 0.1, 1.86 + i * 0.1, 2.12 + i * 0.12] }, T); return <g key={i} transform={`translate(${m.x} ${i * 26}) scale(-1 1)`}><Lit id={`b${i}`} s={TK.s} far dir={[-0.78, -0.55]}><FoeR rig={r.rig} item={gunAt(r.gun.r, <AK />)} /></Lit></g>; } const b = blown(u, m.seed); return <g key={i} transform={`translate(${m.x} ${i * 26}) scale(${i ? -1 : 1} 1)`}><Lit id={`b${i}`} s={TK.s} far dir={[i ? -0.78 : 0.78, -0.55]}><FoeR rig={b.rig} /></Lit></g>; });
  const run = [{ x: -230, v: 640 }, { x: 120, v: 700 }].map((m, i) => { const g = runner(Math.max(0, u - 0.12 - i * 0.12), m.v, 0.2 + i * 0.4, 0); return <g key={`r${i}`} transform={`translate(${m.x} ${60 + i * 24}) scale(${on ? 1 : -1} 1)`}><Lit id={`br${i}`} s={TK.s} far dir={[on ? 0.78 : -0.78, -0.55]}><FoeR rig={on ? g.f.rig : second(0.25 + 0.3 * i).rig} item={gunAt(on ? g.f.gun.r : second(0.25 + 0.3 * i).gun.r, <AK />)} /></Lit></g>; });
  const back = <g transform={tf(TK)}><Tank04 f={f} aim={aim} burn={on ? sm(u / 0.15) : 0} turret={on ? "none" : undefined} />{on && <Rise x={60} y={-420} h={1700} w={120} f={f} o={sm((u - 0.35) / 0.5)} />}{on && <g><circle cx={0} cy={-420} r={1500} fill="url(#r15sun)" opacity={0.9 * Math.exp(-u * 3)} /><Burst x={-60} y={-420} u={u} r={620} c="#ffe2b0" seed={5} n={13} bits="#4a4038" g={1700} /><g opacity={1 - sm((u - 0.42) / 0.42)}><Boom x={0} y={-330} u={u} s={2.5} seed={7} id="bb" /></g></g>}{on && <Tank04 f={f} burn={1} hull={false} turret={`translate(${tx} ${ty}) rotate(${ta} -30 -450)`} />}{run}{mans}</g>;
  return <Frame><Street id="b" cam={{ s: z * lerp(1, 1.06, sm((T - CUT_B) / 2.3)), cx: 30 }} f={f} sets={1} fg={0} floor={1450} sunX={300} sk={shake(T, [[BOOM, 46]])} flashO={on ? 0.75 * Math.exp(-u * 9) : 0} back={back} cast={<g><g transform="translate(-205 84)"><PitBack /><g transform="translate(0 40)"><Lit id="bd" s={z}><DadR rig={dad} face={fr && !on ? "shout" : u > 0.75 ? "ask" : "fear"} /></Lit><Slab x={92} y={-34} /></g><PitFront /></g>{rk > 0 && !on && <g><path d={`M${R0} L${lerp(R0[0], rp[0], 0.97)},${lerp(R0[1], rp[1], 0.97)}`} stroke="#e9d3c6" strokeWidth={26} strokeLinecap="round" opacity={0.5} filter="url(#dusoft)" /><Rocket x={rp[0]} y={rp[1]} r={ra} s={1} /></g>}</g>} /></Frame>; };

/* ================= C: to the barrier under fire, then he answers ================= */
const FA: Place = { x: 540, y: -104, s: 0.66, flip: true }, FB: Place = { x: 812, y: -136, s: 0.66, flip: true }, ME: Place = { x: 0, y: 0, s: 1 };
const E1 = { shots: CE.filter((_, i) => i < 4), hit: CF[1] + 0.04 }, E2 = { shots: CE.filter((_, i) => i >= 4) };
const TGT: Pt[] = [[-760, -650], [-760, -610], [330, -322], [418, -230], [262, -322], [330, -322], [398, -262], [372, -322], [410, -220]];
export const ShotC: React.FC<{ t0?: number }> = ({ t0 = CUT_C }) => { const f = useCurrentFrame() / 2 + t0 * 30, T = f / 30, me = cover(T), a = rifleman(E1, T), b = rifleman(E2, T), z = 0.84, cam = { s: z * lerp(1, 1.05, sm((T - CUT_C) / 2.7)), cx: lerp(230, 318, sm((T - CUT_C) / 0.8)) }, CA = b2c(cam, FA), CB = b2c(cam, FB), slide = c01((T - IN) / 0.3);
  const nu = T - THROW15, h0 = cover(THROW15).hand, land: Pt = [900, -480], np: Pt = [lerp(h0[0], land[0], nu / 0.67), lerp(h0[1], land[1], nu / 0.67) - 620 * Math.sin(Math.PI * c01(nu / 0.67) * 0.92)], ha = c01(1 - Math.abs(T - 5.72) * 6);
  const chips: [number, number][] = [[262, CE[4]], [330, CE[5]], [378, CE[7]]].filter(([, q]) => T > q + 0.045).map(([x], i) => [x, 18 + 5 * i] as [number, number]); void ha;
  const Es = CE.map((q, i) => { const p = i < 4 ? CA : CB, g = i < 4 ? a : b; return <Shot key={i} a={pt(p, muz15(g))} b={TGT[i]} u={T - q} w={6} />; });
  const back = <g><g transform="translate(0 0)"><Foe p={FA} f={a} id="ca" far z={z} hit={T > E1.hit ? 1 : 0} /><clipPath id="cbc"><rect x={400} y={-900} width={900} height={690} /></clipPath><g clipPath="url(#cbc)"><g transform={`translate(0 ${190 * (1 - sm((T - 5.12) / 0.13))})`}><Foe p={FB} f={b} id="cb" far z={z} /></g></g></g><g transform="translate(836 -86) scale(0.66)"><Wreck f={f} fire={false} /></g></g>;
  return <Frame><Street id="c" cam={cam} f={f} sets={0} fg={0} floor={1450} sunX={240} back={back} sk={shake(T, [...CF.map((q) => [q, 7] as [number, number]), [CE[4], 6], [CE[5], 6]])} cast={<g>
    <CastSh x={me.rig.hip[0]} w={80} /><Puff x={-10} y={6} u={T - IN - 0.06} s={1.2} seed={5} c="#c7a596" />{slide > 0 && slide < 1 && <Puff x={40} y={0} u={T - IN - 0.12} s={0.9} seed={9} c="#c7a596" />}
    <Lit id="cm" s={z}><FriendR rig={me.rig} face={T > 4.8 && T < 5.35 ? "shout" : "grit"} wind={T < 4.6 ? 1 : 0.3} item={gunAt(me.gun.r, <M4 />)} /></Lit>
    {T > 5.5 && T < THROW15 && <g transform={`translate(${me.hand})`}><circle r={13} fill="#4c5a3a" {...ink(3.5)} /><path d="M-4,-12 h9 v-8 h-9 Z" fill="#8b8f86" {...ink(2.4)} /></g>}
    <Barrier x={166} w={262} h={322} seed={3} chips={chips} />
    {Es}{CF.map((q, i) => <Shot key={`m${i}`} a={pt(ME, muz15(me))} b={i === 1 ? pt(CA, [-4, -330]) : i === 0 ? [640, -352] : [790, -372]} u={T - q} />)}
    {CE.map((q, i) => i > 1 && <g key={`h${i}`}><Burst x={TGT[i][0]} y={TGT[i][1]} u={T - q - 0.045} r={i < 4 ? 46 : 58} c="#ffe2b0" seed={i + 3} bits={i < 4 ? "#6d5a62" : "#a39a9b"} n={7} g={1300} dir={-0.5} /><Puff x={TGT[i][0]} y={TGT[i][1]} u={T - q - 0.045} s={i < 4 ? 0.6 : 0.85} seed={i + 20} c="#c9b2a8" /></g>)}
    <Burst x={pt(CA, [-4, -330])[0]} y={pt(CA, [-4, -330])[1]} u={T - E1.hit} r={52} c="#fff3d6" seed={2} n={7} />
    <Fl p={ME} f={me} k={flash(CF, T)} /><Fl p={CA} f={a} k={T < E1.hit ? flash(E1.shots, T) : 0} /><Fl p={CB} f={b} k={flash(E2.shots, T)} />
    {nu >= 0 && nu < 0.7 && <g transform={`translate(${np}) rotate(${nu * 900}) scale(${lerp(1, 0.75, c01(nu / 0.67))})`}><circle r={14} fill="#4c5a3a" {...ink(3.5)} /><path d="M-4,-12 h9 v-9 h-9 Z" fill="#8b8f86" {...ink(2.4)} /></g>}
  </g>} /></Frame>; };

/* ================= D: the grenade ================= */
export const ShotD: React.FC<{ t0?: number }> = ({ t0 = CUT_D }) => { const f = useCurrentFrame() / 2 + t0 * 30, T = f / 30, u = T - BOOM2, on = u >= 0, z = 0.9, L1 = CUT_D + 0.26, X = 360;
  const p = c01((T - CUT_D) / (L1 - CUT_D)), n2 = c01((T - L1) / 0.24), g: Pt = T < L1 ? [lerp(-320, X - 50, p), lerp(-900, -6, p * p)] : [lerp(X - 50, X, n2), -6 - 60 * Math.sin(Math.PI * n2)];
  const seen = T > L1 + 0.1, A = rifleman({ shots: [CUT_D + 0.02, CUT_D + 0.13, CUT_D + 0.24] }, T), pa: Place = { x: 170, y: -34, s: 1, flip: !seen }, pb: Place = { x: 610, y: 10, s: 1, flip: true }, ba = blown(u, 1), bb = blown(u, 2), k = sm((T - L1 - 0.14) / 0.24);
  const Bq = second(k), Aq = seen ? looking(k) : A, wob = on ? -7 * Math.exp(-u * 3.5) * Math.cos(u * 13) : 0;
  return <Frame><Street id="d" cam={{ s: z * (on ? 1 : lerp(1, 1.05, sm((T - CUT_D) / 0.7))), cx: 270 }} f={f} sets={1} fg={0} floor={1450} sunX={330} sk={shake(T, [[BOOM2, 44]])} flashO={on ? 0.7 * Math.exp(-u * 10) : 0} back={<g transform="translate(700 -120) scale(0.44)"><Tank04 f={f} burn={1} hull turret="translate(1224 330) rotate(188 -30 -450)" /></g>} cast={<g>
    <g transform={tf(pa)}><Lit id="da" s={z} dir={[pa.flip ? -0.78 : 0.78, -0.55]}><FoeR rig={on ? ba.rig : Aq.rig} item={on ? null : gunAt(Aq.gun.r, <AK />)} /></Lit></g>
    <g transform={`translate(-330 10) rotate(${wob} -600 0)`}><Wreck f={f} fire={on && u > 0.1} /></g>
    <CastSh x={pb.x + (on ? 300 * c01(u * 2) : 0)} w={90} /><g transform={tf(pb)}><Lit id="db" s={z} dir={[-0.78, -0.55]}><FoeR rig={on ? bb.rig : Bq.rig} item={on ? null : gunAt(Bq.gun.r, <AK />)} /></Lit></g>
    {!on && <Fl p={pa} f={A} k={flash([CUT_D + 0.02, CUT_D + 0.13, CUT_D + 0.24], T)} />}
    {!on && <g><ellipse cx={g[0]} cy={14} rx={18} ry={5} fill="#0b0810" opacity={0.6 * p} /><g transform={`translate(${g}) rotate(${T < L1 + 0.24 ? T * 1100 : 20})`}><circle r={16} fill="#5d6d46" {...ink(4)} /><path d="M-5,-14 h11 v-10 h-11 Z" fill="#9ca097" {...ink(3)} /><path d="M6,-22 q14,4 13,20" stroke={INK} strokeWidth={4} fill="none" /></g></g>}
    <Burst x={X - 50} y={0} u={T - L1} r={34} c="#ffe7a8" seed={3} n={6} />
    {on && <g><circle cx={X} cy={-120} r={900} fill="url(#r15sun)" opacity={0.9 * Math.exp(-u * 4)} /><Rise x={X} y={-60} h={620} w={70} f={f} o={sm((u - 0.3) / 0.3)} /><g opacity={1 - sm((u - 0.36) / 0.34)}><Boom x={X} y={0} u={u} s={1.05} seed={4} id="db" /></g><Burst x={X} y={-60} u={u} r={260} c="#ffe2b0" seed={8} n={11} bits="#6d5a62" g={1700} /></g>}</g>} /></Frame>; };

/* ================= E: hand to hand over Dad ================= */
export const ShotE: React.FC<{ t0?: number }> = ({ t0 = CUT_E }) => { const f = useCurrentFrame() / 2 + t0 * 30, R = f / 30, T = storyE(R), me = friendE(T), en = knifeman(T), wr = wrist(T), hold = 1 - sm((T - SLAM) / 0.08), D: Pt = [34, 112], rel = (p: Pt): Pt => [p[0] - D[0], p[1] - D[1]];
  const pre = R < SLAM, k = sm((R - SLAM + 0.3) / 0.7), out = sm((R - BUTT) / 0.8), z = lerp(1.3, 1.12, k) * lerp(1, 0.96, out), cx = lerp(-95, 150, k) + 118 * out, up = 1 - hold;
  const dad = dadPit({ hips: lerp(-68, -60, up), chest: lerp(4, 10, up), neck: lerp(20, 14, up), hF: rel([lerp(wr[0] - 4, D[0] + 10, up), lerp(wr[1] + 12, D[1] - 70, up)]), hB: rel([lerp(wr[0] - 26, D[0] - 150, up), lerp(wr[1] + 24, D[1] - 34, up)]) });
  const headE: Pt = [WX15 - headPt(en.rig)[0], headPt(en.rig)[1]], bel: Pt = [WX15 - en.rig.shoulder[0] * 0.4 - en.rig.hip[0] * 0.6, en.rig.shoulder[1] * 0.4 + en.rig.hip[1] * 0.6], sh: Pt = [WX15 - en.rig.shoulder[0], en.rig.shoulder[1]], lie = sm((T - BUTT - 0.2) / 0.3);
  return <Frame><Street id="e" cam={{ s: z, cx }} f={f} sets={0} fg={0} floor={1400} sunX={250} sk={shake(R, HITS15.map(([a, , v]) => [a, v] as [number, number]))} flashO={HITS15.reduce((m, [a]) => (R >= a && R < a + 0.05 ? 0.22 : m), 0)} back={<g transform="translate(560 -120) scale(0.4)"><Tank04 f={f} burn={1} turret="translate(1224 330) rotate(188 -30 -450)" /></g>} cast={<g>
    <CastSh x={me.rig.hip[0]} w={82} /><CastSh x={WX15 - en.rig.hip[0] + 40 * lie} w={lerp(82, 230, lie)} />
    <g transform={`translate(${D[0]} ${D[1] - 42})`}><PitBack /></g>
    <g transform={`translate(${WX15} 0) scale(-1 1)`}><Lit id="ee" s={z} dir={[-0.78, -0.55]}><FoeR rig={en.rig} item={en.free ? null : gunAt(en.gun.r, <Knife />)} /></Lit>{en.free && <Held f={en} el={<Knife />} />}</g>
    <g transform={`scale(1 ${1 + 0.009 * Math.sin((R - BUTT) * 9) * sm((R - BUTT - 0.4) / 0.3)})`}><Lit id="em" s={z}><FriendR rig={me.rig} face={pre || (R > BUTT - 0.2 && R < BUTT + 0.3) ? "shout" : "grit"} wind={1} item={gunAt(me.gun.r, <M4 />)} /></Lit></g>
    <g transform={`translate(${D})`}><Lit id="ed" s={z}><DadR rig={dad} face={pre ? "grit" : R < BUTT + 0.2 ? "fear" : "ask"} /></Lit><Slab x={92} y={-34} /><g transform="translate(0 -42)"><PitFront /></g></g>{pre && <g transform={`translate(${WX15} 0) scale(-1 1)`}><Held f={en} el={<Knife />} /><circle cx={en.rig.handF[0]} cy={en.rig.handF[1]} r={14} fill="#24272a" {...ink(3.5)} /></g>}
    <Burst x={sh[0] - 46} y={sh[1] + 6} u={T - SLAM} r={104} c="#ffe7a8" seed={1} n={9} /><Puff x={150} y={6} u={T - SLAM - 0.1} s={1.1} seed={6} c="#c7a596" />
    <Burst x={bel[0] - 22} y={bel[1]} u={T - FIST} r={86} c="#ffe2b0" seed={3} n={8} /><Burst x={headE[0] - 34} y={headE[1] + 14} u={T - BUTT} r={120} c="#fff3d6" seed={5} n={10} />
    <Puff x={WX15 - en.rig.hip[0] + 60} y={4} u={T - BUTT - 0.44} s={1.6} seed={8} c="#c7a596" />
  </g>} /></Frame>; };
void SLASH; void rng;
export const SHOTS15 = [["A", ShotA, 0, CUT_B], ["B", ShotB, CUT_B, CUT_C], ["C", ShotC, CUT_C, CUT_D], ["D", ShotD, CUT_D, CUT_E], ["E", ShotE, CUT_E, FIGHT_S]] as const;
/** exact frame borders at 60 fps, so the parts join without a gap */
export const FR15 = SHOTS15.map(([n, C, a, b]) => ({ n, C, a: Math.round(a * 60), b: Math.round(b * 60) }));
