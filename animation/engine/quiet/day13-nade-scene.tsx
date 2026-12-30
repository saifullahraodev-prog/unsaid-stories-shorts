// Day 13 remake, montage bar 3: the grenade. One of ours pinned behind sandbags (near left), the machine-gun nest on its rise (right, in haze).
// Light = the burning front behind the nest, then the blast itself. Motion in day13-nade.ts.
import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { rng, W, H } from "./kit";
import { ink, Vignette } from "./day01-sets";
import { Grenade, GrenadePin, Rifle11 } from "./day11-props";
import { Wire } from "./day11-sets";
import { ENEMY13, SOL13 } from "./day13-cast";
import { Coil, Crater, edge, Haze, Plume, Tree } from "./day13-wide2";
import { Burst, DuDefs, Lit, Man, Puff, Rock } from "./day13-duel-scene";
import { Shot } from "./day13-cover-scene";
import { FAR, NEAR, Sack, SackWall, SHADE, Tone } from "./day13-sacks";
import { at, BOOM, CLINK, G1, G2, gunner, loader, MUZ, NADE_S, nadeAt, NEST, P2, PIN, PIVOT, PT, ROUNDS, STOPS, storyN, THROW, thrower } from "./day13-nade";
type Pt = [number, number];
const LINE: Tone = { c: ["#b3a684", "#a59877", "#bdb08e", "#aa9e80"], dark: "#33291f", lit: "#ffe2b8" };
const INK = "#121416", FLOOR = 1400, c01 = (v: number) => Math.max(0, Math.min(1, v)), sm = (v: number) => { const k = c01(v); return k * k * (3 - 2 * k); }, lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const Put: React.FC<{ p: P2; children: React.ReactNode }> = ({ p, children }) => <g transform={`translate(${p.x} ${p.y}) scale(${p.flip ? -p.s : p.s} ${p.s})`}>{children}</g>;
/** the heavy gun on its tripod, barrel to the left; origin = its pivot */
export const Heavy: React.FC<{ legs?: boolean; belt?: number }> = ({ legs = true, belt = 0 }) => <g>
  {legs && <path d="M0,0 L-64,124 M0,0 L62,124 M0,0 L4,124" stroke={INK} strokeWidth={15} strokeLinecap="round" />}{legs && <path d="M0,0 L-64,124 M0,0 L62,124" stroke="#4a4f52" strokeWidth={6} strokeLinecap="round" />}
  <path d="M0,0 L-306,6" stroke={INK} strokeWidth={24} strokeLinecap="round" /><path d="M0,0 L-306,6" stroke="#4b5054" strokeWidth={13} strokeLinecap="round" /><path d="M-40,0 L-216,3" stroke={INK} strokeWidth={42} strokeLinecap="round" /><path d="M-40,0 L-216,3" stroke="#3c4144" strokeWidth={33} strokeLinecap="round" />
  {[-70, -105, -140, -175, -208].map((x) => <circle key={x} cx={x} cy={2} r={5} fill={INK} />)}<path d="M-46,-12 L-210,-9" stroke="#ffcf9e" strokeWidth={3} opacity={0.6} />
  <rect x={-40} y={-28} width={118} height={54} rx={8} fill="#3a3f42" {...ink(5)} /><path d="M-30,-22 H68" stroke="#ffcf9e" strokeWidth={4} opacity={0.6} /><path d="M78,-10 h22 M78,12 h22 M100,-18 v38" stroke={INK} strokeWidth={9} strokeLinecap="round" />
  <path d={`M20,26 q${8 + belt * 5},36 34,66`} stroke={INK} strokeWidth={15} fill="none" /><path d={`M20,26 q${8 + belt * 5},36 34,66`} stroke="#c69a3f" strokeWidth={9} strokeDasharray="5 3" fill="none" /></g>;
/** the gun thrown clear of the nest */
const HeavyFly: React.FC<{ u: number }> = ({ u }) => <g transform={`translate(${PIVOT[0] - 330 * u} ${PIVOT[1] - 1050 * u + 1250 * u * u}) rotate(${-520 * u}) scale(${NEST.s})`}><Heavy /></g>;
/** an explosion drawn as one billowing mass: a single ink outline round it, dark smoke outside, fire inside that burns down as it rises */
export const Boom: React.FC<{ x: number; y: number; u: number; s?: number; seed?: number; id: string }> = ({ x, y, u, s = 1, seed = 1, id }) => {
  if (u < 0) return null; const q = rng(seed), g = 1 - Math.exp(-u * 11), rise = 150 * u + 90 * g, B = Array.from({ length: 26 }, (_, i) => { const a = -Math.PI * (0.02 + 0.96 * q()), d = (0.35 + 0.65 * q()) * 205 * g, r = (54 + 52 * q()) * (0.35 + 0.65 * g) * (1 + 0.35 * u), kind = i < 9 ? 0 : i < 17 ? 1 : 2, j = q();
    return kind === 0 ? { x: (i - 4) * 58 * g, y: -r * 0.42 - 10 * j, r: r * 0.72 } : { x: Math.cos(a) * d * (kind === 2 ? 0.75 : 1.1), y: Math.sin(a) * d * (kind === 2 ? 1.75 : 0.8) - rise * (0.3 + 0.6 * j) - 40, r }; });
  const fire = 1 - sm((u - 0.1) / 0.5), core = 1 - sm((u - 0.03) / 0.26);
  const pass = (f: string, sc: number, dx: number, dy: number, o = 1) => <g fill={f} opacity={o}>{B.map((b, i) => <circle key={i} cx={b.x * (0.55 + 0.45 * sc) + dx} cy={b.y * (0.55 + 0.45 * sc) + dy} r={b.r * sc} />)}</g>;
  return <g transform={`translate(${x} ${y}) scale(${s})`}>
    <defs><radialGradient id={id}><stop offset="0" stopColor="#fff4d0" /><stop offset="0.35" stopColor="#ffb45a" stopOpacity={0.7} /><stop offset="1" stopColor="#ff8a30" stopOpacity={0} /></radialGradient></defs>
    <ellipse cx={0} cy={-150} rx={760} ry={640} fill={`url(#${id})`} opacity={0.75 * fire} style={{ mixBlendMode: "screen" }} />
    {Array.from({ length: 13 }, (_, i) => { const a = -Math.PI * (0.06 + 0.88 * (i + q()) / 13), v = 620 + 620 * q(), t0 = Math.max(0, u - 0.05), X = (w: number) => Math.cos(a) * v * w, Y = (w: number) => Math.sin(a) * v * w + 950 * w * w; return u < 0.42 && <path key={i} d={`M${X(t0)},${Y(t0) - 40} L${X(u)},${Y(u) - 40}`} stroke="#ffd48a" strokeWidth={9 * (1 - u / 0.42)} strokeLinecap="round" />; })}
    <g fill={INK}>{B.map((b, i) => <circle key={i} cx={b.x} cy={b.y} r={b.r + 6} />)}</g>
    {pass("#4b3f3a", 1, 0, 0)}{pass("#6d5547", 0.84, 14, -10)}{pass("#d9652b", 0.8, 0, 26, fire)}{pass("#ff9a3c", 0.62, 0, 40, fire)}{pass("#ffd27a", 0.42, 0, 46, core)}{pass("#fff4d6", 0.26, 0, 44, core)}
    {u < 0.03 && <path d={Array.from({ length: 28 }, (_, i) => { const a = i / 28 * 6.283, l = (i % 2 ? 120 : 220 + 110 * q()); return `${i ? "L" : "M"}${(Math.cos(a) * l).toFixed(1)},${(Math.sin(a) * l - 110).toFixed(1)}`; }).join(" ") + " Z"} fill="#fff6dc" stroke={INK} strokeWidth={7} strokeLinejoin="round" />}
  </g>;
};
export const NadeScene: React.FC<{ T: number; f: number; men?: boolean }> = ({ T, f, men = true }) => {
  const t = storyN(T), th = thrower(t), g1 = gunner(t), g2 = loader(t), n = nadeAt(t), ub = t - BOOM, blown = ub >= 0;
  const k = sm((T - 0.35) / 0.9), cam = { s: lerp(1.05, 1.16, k), cx: lerp(18, 96, k) };
  const q = T - BOOM, amp = q >= 0 ? Math.max(0, 1 - q / 0.5) ** 2 * 36 : T < STOPS ? 2.2 : 0, sk = [amp * Math.sin(T * 95 + 1.4), amp * Math.cos(T * 78)];
  const L: React.FC<{ p: number; children: React.ReactNode; filter?: string }> = ({ p, children, filter }) => { const z = 1 + (cam.s - 1) * p; return <g filter={filter}><g transform={`translate(${540 - cam.cx * z * p} ${FLOOR}) scale(${z})`}>{children}</g></g>; };
  const shot = ROUNDS.filter(([a]) => T >= a && T < a + 0.034 && a < STOPS)[0], kick = shot ? 1 : 0, BX: Pt = [NEST.x - 62, NEST.y - 60];
  const trail = t > THROW && t < CLINK ? Array.from({ length: 9 }, (_, i) => nadeAt(Math.max(THROW, t - i * 0.02)).p) : [];
  const pin = c01((t - PIN) / 0.5), P0 = at(PT, [120, -190]);
  return (
    <g transform={`translate(${540 + sk[0]} ${960 + sk[1]}) scale(1.045) translate(-540 -960)`}>
      <DuDefs />
      {/* 1 sky, fire, smoke */}
      <L p={0.08}><rect x={-900} y={-1700} width={2000} height={2600} fill="url(#dusky)" /><ellipse cx={270} cy={-500} rx={780} ry={700} fill="url(#dusun)" opacity={0.95 + 0.04 * Math.sin(f * 0.6)} />
        <g filter="url(#dusmoke)"><Plume x={90} y={-560} h={900} w={130} drift={-520} seed={35} f={f} o={0.7} warm={0.9} /><Plume x={470} y={-560} h={760} w={100} drift={-300} seed={39} f={f} o={0.5} warm={0.6} /></g></L>
      {/* 2 far ridge */}
      <L p={0.18}><g transform="translate(-90 0)"><path d={edge(29, -430, 12, 110, (x) => -70 * sm((x - 60) / 420))} fill="#4a505c" stroke={INK} strokeWidth={2.5} />{[[-300, 130, -5], [-190, 96, 7], [-40, 140, 4], [60, 84, -7]].map(([x, h, l], i) => <Tree key={i} x={x} y={-426} h={h} w={18} lean={l} seed={130 + i} c="#4a505c" line={2.5} />)}</g><path d="M400,-486 H1200 V200 H400 Z" fill="#4a505c" /></L>
      <g transform="translate(0 40)"><Haze id="ndh1" top={420} peak={900} o={0.55} /></g>
      {/* 3 the slope, wire */}
      <L p={0.6}><path d={edge(40, -262, 10, 80, (x) => -66 * sm((x - 60) / 220))} fill="#6a594c" stroke={INK} strokeWidth={3.5} /><Tree x={-392} y={-262} h={220} w={28} lean={6} seed={140} c="#3a3634" lit="#ffc796" line={3.5} /><g transform="translate(-330 -262) scale(0.42)"><Wire x0={0} x1={760} y={0} n={5} /></g></L>
      {/* 4 the nest */}
      <L p={1}>
        <SackWall rows={[[322, 640], [330, 640]]} y={-350} seed={81} tone={FAR} w={60} h={26} step={20} line={3} />
        {men && <g><Lit id="nd2" s={cam.s / 0.6} k="url(#duen)"><Put p={G2}><Man f={g2} look={ENEMY13} en glint={0.8} gunEl={<g />} /></Put></Lit><Lit id="nd1" s={cam.s / 0.6} k="url(#duen)"><Put p={G1}><Man f={g1} look={ENEMY13} en glint={0.8} gunEl={<g />} /></Put></Lit></g>}
        {!blown ? <g transform={`translate(${PIVOT[0] + 5 * kick} ${PIVOT[1]}) scale(${NEST.s}) rotate(${-1.4 * kick})`}><Heavy belt={kick} /></g>
          : null}
        <path d={edge(46, -214, 8, 80, (x) => -56 * sm((x - 190) / 110))} fill="#8a705a" {...ink(4)} />
        {!blown ? <SackWall rows={[[206, 640], [216, 640], [212, 640], [226, 640], [232, 640]]} y={-248} seed={87} tone={FAR} w={62} h={27} step={21} line={3} /> : <g><ellipse cx={360} cy={-252} rx={150} ry={16} fill="#17120f" opacity={0.8} />{[[232, -248, -4], [470, -250, 5], [520, -248, -8], [280, -240, 9]].map(([x, y, r], i) => <g key={i} transform={`translate(${x} ${y}) rotate(${r}) scale(0.54)`}><Sack x={60} y={4} seed={i + 40} tone={SHADE} /></g>)}</g>}
      </L>
      <g transform="translate(0 70)"><Haze id="ndh2" top={640} peak={1120} o={blown ? 0.18 : 0.24} /></g>
      <L p={1}><Boom x={BX[0] + 40} y={NEST.y + 18} u={q} s={0.98} seed={7} id="ndb" />
        {q > 0.034 && Array.from({ length: 11 }, (_, i) => { const r = rng(60 + i), vx = (r() - 0.55) * 900, vy = -500 - 700 * r(), y = -290 - 26 * (i % 3) + vy * ub + 1250 * ub * ub; return y < -190 && <g key={i} transform={`translate(${244 + i * 24 + vx * ub} ${y}) rotate(${(r() - 0.5) * 900 * ub}) scale(0.5)`}><Sack x={0} y={22} seed={i + 50} tone={FAR} /></g>; })}
        {q > 0.034 && <HeavyFly u={ub} />}</L>
      {/* 5 open ground, then OUR TRENCH: sandbag line along its far edge, plank wall, the men, and the near edge of the ground in front of their legs */}
      <L p={1}><path d={edge(48, -168, 7, 80)} fill="url(#durub)" {...ink(4.5)} /><path d={edge(48, -168, 7, 80)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} />
        {[[210, -140, 11], [60, -146, 9], [-300, -142, 12]].map(([x, y, r], i) => <Rock key={i} seed={170 + i} x={x} y={y} r={r} c="#6b5846" />)}<g transform="translate(-120 -132) scale(0.5)"><Wire x0={0} x1={1300} y={0} n={8} /></g>
        {/* earth thrown up under the bags, and the shored wall below them */}
        <path d={edge(59, -58, 9, 60)} fill="#5e4b39" {...ink(4.5)} />
        <SackWall rows={[[-760, 760], [-740, 770], [-770, 760]]} y={-8} seed={67} tone={LINE} hop={T < STOPS ? 0.5 * Math.abs(Math.sin(T * 26)) : 0} />
        {[[-560, -116], [330, -118], [440, -114]].map(([x, y], i) => <Sack key={i} x={x} y={y} r={[-5, 4, -3][i]} seed={23 + i} tone={LINE} />)}
        <rect x={-800} y={-14} width={1600} height={220} fill="#2a2119" />
        {[0, 1, 2].map((k) => <path key={k} d={`M-800,${-6 + k * 38} H800 V${28 + k * 38} H-800 Z`} fill={["#5d4a39", "#4f3f31", "#433529"][k]} {...ink(4)} />)}
        {Array.from({ length: 9 }, (_, i) => { const x = -690 + i * 178; return <g key={i}><path d={`M${x},-24 h30 v230 h-30 Z`} fill="#6a533e" {...ink(4)} /><path d={`M${x + 25},-20 v120`} stroke="#ffcf9e" strokeWidth={3} opacity={0.5} /></g>; })}
        <path d="M-800,-12 H800 V22 H-800 Z" fill="#0c0a09" opacity={0.35} />
        {men && <g><g transform="translate(-392 150) rotate(-80) scale(0.92)"><Rifle11 /></g>
          <Lit id="ndM" s={cam.s}><Put p={{ x: 190, y: 214, s: 0.95 }}><Man f={thrower(t < 1.11 ? 1 + 0.02 * Math.sin(T * 30) : t - 0.11)} look={SOL13[2]} face={t < 1.77 ? "fear" : "stern"} gunEl={<g />} /></Put></Lit>
          <Lit id="ndT" s={cam.s}><Put p={PT}><Man f={th} look={SOL13[0]} face={t < 0.2 ? "fear" : t < 0.66 ? "fury" : t < 1.66 ? "pain" : "stern"} gunEl={t < THROW ? <Grenade x={4} y={-6} s={1.25} pin={t < PIN} /> : <g />} /></Put></Lit></g>}
        {/* the near edge */}
        <path d={edge(58, 44, 8, 70)} fill="url(#dumud)" {...ink(5)} /><path d={edge(58, 44, 8, 70)} filter="url(#dugrain)" style={{ mixBlendMode: "overlay" }} opacity={0.3} /><path d={edge(58, 49, 8, 70)} fill="none" stroke="#ffd9ae" strokeWidth={4} opacity={0.5} />
        <SackWall rows={[[-760, -420], [-740, -500]]} y={78} seed={71} tone={NEAR} w={116} h={50} step={40} /><SackWall rows={[[352, 760], [440, 760]]} y={80} seed={73} tone={NEAR} w={116} h={50} step={40} />
        <Crater x={60} y={150} rx={230} ry={32} water={1} k={0.85} id="ndc1" />{[[-200, 100, 13], [-80, 84, 9], [-330, 124, 14], [300, 116, 11]].map(([x, y, r], i) => <Rock key={i} seed={150 + i} x={x} y={y} r={r} c="#5f4f41" />)}
        {men && t >= PIN && pin < 1 && <GrenadePin x={P0[0] + 150 * pin} y={P0[1] - 260 * pin + 420 * pin * pin} s={1.3} />}
        {/* machine-gun fire */}
        {ROUNDS.filter(([a]) => a < STOPS).map(([a, b, h], i) => <g key={i}><Shot a={MUZ} b={b} u={T - a} w={5} />{h && <g><Burst x={b[0]} y={b[1]} u={T - a - 0.045} r={50} c="#ffe2b0" seed={i + 2} bits="#8d7459" n={7} g={1300} dir={-0.6} /><Puff x={b[0]} y={b[1]} u={T - a - 0.045} s={0.55} seed={i + 30} c="#c4a586" /></g>}</g>)}
        {shot && <g transform={`translate(${MUZ[0]} ${MUZ[1]}) scale(0.62)`}><circle r={230} fill="url(#dusun)" opacity={0.6} /><path d="M6,-6 L-16,-44 L-34,-16 L-74,-34 L-72,-10 L-150,0 L-72,12 L-74,36 L-34,18 L-16,46 L6,10 Z" fill="#ff9a3c" stroke={INK} strokeWidth={4} strokeLinejoin="round" /><path d="M0,-6 L-40,-10 L-104,0 L-40,11 L0,8 Z" fill="#fff6d8" /></g>}
        {/* the grenade in the air */}
        {trail.length > 1 && trail.slice(1).map((p, i) => <path key={i} d={`M${trail[i]} L${p}`} stroke="#fff0cf" strokeWidth={11 - i * 1.2} strokeLinecap="round" opacity={0.55 - i * 0.06} />)}
        {t >= THROW && t < BOOM && <g transform={`translate(${n.p}) rotate(${n.r})`}><Grenade s={n.s * 1.45} pin={false} lever={c01((t - THROW) / 0.2) < 1 ? 3 * c01((t - THROW) / 0.2) : 99} /></g>}
        <Burst x={NEST.x - 116} y={NEST.y - 94} u={T - CLINK} r={40} c="#ffe7a8" seed={3} n={6} />
      </L>
      {/* 6 near mud, 7 blurred foreground */}
      <L p={1.3}><path d={edge(74, 214, 18, 120, (x) => 26 * Math.sin(x * 0.006 + 3))} fill="#211c18" {...ink(6)} />{[[110, 262, 24], [-80, 284, 18], [220, 296, 30]].map(([x, y, r], i) => <Rock key={i} seed={160 + i} x={x} y={y} r={r} c="#2f2822" />)}</L>
      <g filter="url(#dufg)" transform={`translate(${-(cam.cx - 18) * 0.8} ${(cam.s - 1.05) * 300})`}><path d="M-300,2300 V1720 Q-80,1660 90,1726 Q300,1800 540,1796 Q800,1786 980,1700 Q1120,1640 1500,1690 V2300 Z" fill="#0a0a0b" /><g stroke="#0a0b0e" strokeWidth={24} strokeLinecap="round"><path d="M950,1800 L914,1500" /><path d="M560,1840 L590,1620" /></g><Coil x0={460} x1={1240} y={1780} r={84} w={7} c="#0a0b0e" n={8} /></g>
      <g>{Array.from({ length: 24 }, (_, i) => { const r = rng(500 + i), x0 = r() * 1200, y0 = r() * 1500, v = 1.4 + r() * 2.4; return <circle key={i} cx={((x0 - f * v * 1.1) % 1200 + 1200) % 1200 - 60} cy={1500 - ((y0 + f * v * 1.6) % 1500)} r={1.8 + r() * 2.6} fill="#ffb265" opacity={0.35 + 0.5 * r()} />; })}</g>
      {q >= 0 && q < 0.2 && <rect x={-60} y={-60} width={W + 120} height={H + 120} fill="#ffcf90" opacity={0.3 * (1 - q / 0.2)} style={{ mixBlendMode: "screen" }} />}
      <Vignette id="ndv" v={0.38} />
    </g>
  );
};
export const NADE_FRAMES = Math.round(NADE_S * 60);
export const NadeShot: React.FC<{ men?: boolean }> = ({ men }) => { const f = useCurrentFrame() / 2; return <AbsoluteFill style={{ background: "#000" }}><svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" shapeRendering="geometricPrecision"><NadeScene T={f / 30} f={f} men={men} /></svg></AbsoluteFill>; };
