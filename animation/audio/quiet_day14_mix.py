"""Day 14 (ADVANCE, sword era; built from the Day 13 mix) sound on the approved motion tests (50.03 s).
ELECTROSOULS "HARDx" in one unedited take, video 0 = song 16.85, so the DROP (song 43.35) lands on the montage cut = "GODDAMMIT!!".
  hook     loud music, MG fire, blasts, screams, rain
  speech   music low under his voice (ElevenLabs "David", energetic), distant blasts, the ladder
  charge   music up, "ADVAAANCE!!", the army roar (ElevenLabs SFX #2) as the line goes over, run + blasts
  hit      the blast CUTS everything (music, roar, his shout) -> ear ringing, heartbeat, muffled battle; "I SAID ADVANCE..."
  said     the pre-drop bar comes back
  montage  drop: "GODDAMMIT!!" + roar + battle hits on every bar
  sunrise  cheering, music to the end, fade
Usage: python -I audio/quiet_day14_mix.py <out.wav> [nomusic]
"""
import sys, wave, subprocess
import numpy as np
SR = 48000; LIB = "D:/shorts/_SoundLibrary/"; A13 = "D:/shorts/Day13_Advance/3_audio/"; A14 = "D:/shorts/Day14_Advance_Sword/3_audio/"; X14 = A14 + "sfx/"
FR = [450, 563, 225, 296, 56, 1125, 286]                             # D14M frames at 60 fps (hook speech charge hit said montage sunrise)
O = np.concatenate([[0], np.cumsum(FR)]) / 60
O_HOOK, O_SP, O_CH, O_HIT, O_SAID, O_MONT, O_SUN, TOTAL = O
N = int(round(TOTAL * SR)); BAR = 1.875
BOOM = O_HIT + 0.35                                                   # the fireball lands ahead of him: everything cuts here

def read_any(path, ss=0, t=None):
    cmd = ["ffmpeg", "-loglevel", "error", "-ss", str(ss)] + (["-t", str(t)] if t else []) + ["-i", path, "-ac", "2", "-ar", str(SR), "-f", "s16le", "-"]
    return np.frombuffer(subprocess.run(cmd, capture_output=True, check=True).stdout, np.int16).reshape(-1, 2) / 32768.0
_c = {}
def snd(n):
    if n not in _c: _c[n] = read_any(n if ":" in n else LIB + n + ".wav")
    return _c[n]
def env(n, pts):
    t = np.arange(n) / SR; g = np.full(n, float(pts[0][1]))
    for (a, p), (b, q) in zip(pts, pts[1:]):
        m = (t >= a) & (t < b); u = (t[m] - a) / max(1e-9, b - a); g[m] = p + (q - p) * u * u * (3 - 2 * u); g[t >= b] = q
    return g[:, None]
def low(x, fc):
    f = np.fft.rfftfreq(len(x), 1 / SR); return np.fft.irfft(np.fft.rfft(x, axis=0) / np.sqrt(1 + (f / fc) ** 4)[:, None], len(x), axis=0)
def pan(x, p): return x * np.array([min(1, 1 - p), min(1, 1 + p)])
FX, VO, CROWD = np.zeros((N, 2)), np.zeros((N, 2)), np.zeros((N, 2))
cur = [FX]
def put(x, t, g=1.0, p=0.0):
    b = cur[0]; i = int(round(t * SR)); j = 0
    if i < 0: j, i = -i, 0
    x = x[j:j + N - i]; b[i:i + len(x)] += pan(x, p) * g
def lead(n):
    x = snd(n); return x[max(0, int(np.argmax(np.abs(x).max(1) > .12 * np.abs(x).max())) - 120):]
def clip(n, t, d, g, off=None, p=0.0, fo=0.12, fc=None, rate=1.0):
    x = lead(n) if off is None else snd(n)[int(off * SR):]
    if rate != 1.0: x = x[np.arange(0, len(x) - 1, rate).astype(int)]
    x = x[:int(d * SR)]
    if fc: x = low(x, fc)
    L = len(x) / SR; put(x * env(len(x), [(0, 0), (0.005, 1), (max(.006, L - fo), 1), (L, 0)]), t, g, p)
def bed(n, t0, t1, g, fi=0.3, fo=0.4, off=0.0, fc=None):
    L = int((t1 - t0) * SR); x = snd(n)[int(off * SR):]; x = np.tile(x, (L // len(x) + 1, 1))[:L]
    if fc: x = low(x, fc)
    put(x * env(L, [(0, 0), (fi, g), (t1 - t0 - fo, g), (t1 - t0, 0)]), t0)
SUB = lead("sub_drop")
HITS = []
def blast(t, n="blast_medium", g=.8, p=0.0, sub=.3, d=2.2):
    HITS.append(t); clip(n, t, d, g, p=p, fo=.8)
    if sub: put(SUB[:int(1.5 * SR)], t, sub)
def mg(t0, t1, g=.35, p=.3):                                          # the machine gun: tight rifle cracks
    t, k = t0, 0
    while t < t1: clip("rifle_shot", t, .25, g * (1 if k % 3 else .8), p=p, fc=5000, fo=.1, rate=1.1 + .1 * (k % 2)); t += .085 + .02 * (k % 3); k += 1
def steps(t0, t1, gap, g, n="footsteps_wet"):
    t, k = t0, 0
    while t < t1: clip(n, t, .3, g * (1 if k % 2 else .8), off=.2 + .31 * (k % 4), p=.15 * (-1) ** k); t += gap; k += 1
def ow(n, t, g=.5, p=0.0, d=1.2, rate=1.0, fc=None): clip(n, t, d, g, p=p, rate=rate, fc=fc, fo=.15)


def x14(n): return X14 + n + ".wav"
def clang(t, k=0, g=.8, p=0.0):                                       # one sword clash (3 takes inside PICK_swords)
    HITS.append(t); clip(x14("PICK_swords"), t - .02, .9, g, off=(.38, 1.38, 2.38)[k % 3], p=p, fo=.5)
def gate(t, k, g=1.0):                                                # the ram on the gate: two blows + the burst
    off, d = ((.28, 1.6), (2.28, 1.5), (6.98, 2.2))[k]; HITS.append(t); clip(x14("PICK_gate"), t - .02, d, g, off=off, fo=.6); put(SUB[:int(1.2 * SR)], t, .3 + .2 * (k == 2))
def gallop(t0, t1, g=.5, off=2.0): bed(x14("PICK_gallop"), t0, t1, g, fi=.15, fo=.3, off=off)
def neigh(t, g=.5, d=1.6, rate=1.0): clip(x14("PICK_horse_scream"), t, d, g, off=.45, rate=rate, fo=.4)
def volley(t, g=.55, p=.2): clip(x14("PICK_arrows"), t, 1.6, g, off=.2, p=p, fo=.4)
def thud(t, g=.45, p=0.0): clip("knife_stab", t, .3, g, p=p, fc=2500); clip("dough_thud", t, .3, g * .6, p=p, fc=1200)
def cut(t, g=.7): HITS.append(t); clip("whoosh_soft", t - .12, .3, .45, rate=1.4); clip("knife_stab", t, .4, g); clip("punch_hit", t, .3, g * .6, fc=2500)

# ---------------- 1 hook (0-7.5): we're losing
bed("rain_heavy", 0, BOOM, .3, fi=.05, fo=.02)
bed(x14("PICK_battle"), 0, O_SP + .5, .42, fi=.05, fo=.8)
B1 = O_HOOK                                                           # the arrow storm
volley(B1 + .05, .7, .3); thud(B1 + .9, .35, .2); thud(B1 + 1.0, .3, -.2); thud(B1 + 1.12, .3, .3)
ow("pain_scream1", B1 + .97, .4, .2, d=.8, rate=1.05); ow("pain_hurt", B1 + 1.22, .4, -.1, rate=.95)
clip("body_fall", B1 + 1.35, .6, .45, fc=2400); clip("tool_clank", B1 + 1.4, .3, .3, fc=3500)
B2 = O_HOOK + BAR                                                     # the fireball on the stake line
clip("whoosh_soft", B2 + .1, .5, .5, rate=.7); clip("fire_roar", B2 + .05, .5, .3, fc=3000)
HITS.append(B2 + .55); clip(x14("PICK_fireball"), B2 + .55, 2.0, .85, fo=.8); put(SUB, B2 + .55, .45)
ow("scream_man", B2 + .6, .5, -.2, d=.9); clip("body_fall", B2 + 1.1, .7, .6, fc=2400)
B3 = O_HOOK + 2 * BAR                                                 # the squire, arrows thudding in around him
clip("drag_dirt", B3 + .05, 1.6, .35, fc=3000); clip("panting", B3 + .1, 1.7, .32, off=0, fc=4000)
for k, at in enumerate((.35, .8, 1.2, 1.5)): thud(B3 + at, .55, (-.3, .3, -.1, .2)[k]); clip("bullet_by", B3 + at - .15, .2, .2, p=.3, fc=6000)
B4 = O_HOOK + 3 * BAR                                                 # slow motion: the banner-bearer, the banner
clip("bullet_by2", B4, .25, .4, fc=5000); thud(B4 + .2, .7); ow("cry_pain", B4 + .3, .55, d=1.1, rate=.9, fc=3000)
clip("cloth", B4 + 1.0, .5, .4); clip("body_fall", B4 + 1.35, .8, .6, fc=1800)
HITS.append(B4 + 1.5); clip("water_splash", B4 + 1.5, .7, .45, fc=2200); clip("mud_move", B4 + 1.5, .8, .5, fc=2000); put(SUB[:int(1.2 * SR)], B4 + 1.5, .3)

# ---------------- 2 speech: he rides in, stops; his voice up front
S = O_SP
gallop(S, S + 1.5, .45); neigh(S + 1.45, .3, d=1.0, rate=1.1); clip("cloth", S + 1.5, .5, .3)
for at in (2.4, 5.2, 8.0): clip("footsteps_wet", S + at, .25, .25, off=.2, fc=1800)           # the horse stamps
for at, g, p in ((.9, .35, .4), (3.1, .3, -.4), (5.0, .3, .3), (9.05, .34, -.2)): blast(S + at, "blast_far", g, p, sub=.1)
bed("rain_light", S, O_CH, .18, fi=.5, fo=.1)
bed(x14("PICK_battle"), S + .2, O_CH + .1, .12, fi=.8, fo=.1, off=12, fc=1500)

# ---------------- 3 charge
C = O_CH
clip("whoosh_soft", C + .15, .4, .4); clip("tool_clank", C + .55, .3, .3, fc=6000)             # the sword goes up
neigh(C + .85, .55)                                                   # the horse rears
gallop(C + 1.5, BOOM, .6, off=3.5)
volley(C + BAR + .1, .35, -.3)
blast(C + BAR + .9, "blast_far", .35, .3, sub=.15)

cur[0] = CROWD
R = read_any(A13 + "sfx/PICK_roar.wav")
def roar(t0, t1, off, g, fi=.25, fo=.6):
    x = R[int(off * SR):int(off * SR) + int((t1 - t0) * SR)]; L = len(x) / SR
    put(x * env(len(x), [(0, 0), (fi, 1), (max(fi, L - fo), 1), (L, 0)]), t0, g)
roar(C + 1.15, BOOM, 1.6, .75, fi=.35, fo=.01)
roar(O_MONT, O_MONT + 6.5, 2.0, .8, fi=.03, fo=1.5)
roar(O_MONT + 7 * BAR, O_MONT + 8 * BAR + .5, 6.0, .45, fi=.3, fo=.6)  # the keep stair
roar(O_SUN, TOTAL - .3, 8.0, .25, fi=.5, fo=1.0)
cur[0] = FX

# ---------------- 4 the hit: the fireball, then silence; ringing, heartbeat, muffled battle
H = O_HIT
clip("whoosh_soft", BOOM - .4, .45, .5, rate=.6); clip("fire_roar", BOOM - .35, .35, .35)
clip(x14("PICK_fireball"), BOOM, 2.8, 1.0, fo=1.4); clip("blast_large", BOOM, 2.0, .55, fo=1.0); put(SUB, BOOM, .7)
neigh(BOOM + .15, .55, d=1.8)                                         # the horse screams (heard through the blast)
clip("whoosh_soft", BOOM + .15, .6, .4, rate=.7)
LAND = H + 1.09
clip("body_fall", LAND, .9, .85, fc=900); clip("mud_move", LAND + .02, 1.0, .5, fc=900); put(SUB[:int(1.0 * SR)], LAND, .35); HITS.append(LAND)
ts = np.arange(N) / SR
ring = np.sin(2 * np.pi * 3150 * ts) * .6 + np.sin(2 * np.pi * 3170 * ts) * .4
ring_e = env(N, [(0, 0), (BOOM + .05, 0), (BOOM + .25, .07), (H + 2.5, .05), (O_SAID - .3, .015), (O_SAID, 0)])
put(np.repeat(ring[:, None], 2, 1) * ring_e, 0)
hb = lead("heartbeat")[:int(1.05 * SR)]
for k, t in enumerate(np.arange(H + 1.85, O_SAID - .2, .95)): put(low(hb, 300) * env(len(hb), [(0, 0), (.02, 1), (.85, 1), (1.05, 0)]), t, .8 + .1 * (k % 2))
bed(x14("PICK_battle"), BOOM + .4, O_SAID, .25, fi=1.5, fo=.3, off=5, fc=320)
gallop(H + 1.85, H + 2.7, .18, off=6.0)                               # his horse bolting, muffled
ow("pain_groan", H + 2.0, .3, d=1.2, fc=700)
clip("mud_move", H + 3.05, .6, .55, fc=2500)                          # the hand claws the mud
clip("cloth", H + 3.3, .5, .4, fc=3000); clip("mud_move", H + 3.35, .7, .35, fc=2000)
clip("panting", H + 3.4, 1.4, .35, off=.4, fc=1800)
clip("cloth", H + 4.45, .4, .35, fc=3000); clip("tool_clank", H + 4.5, .2, .2, fc=2500)       # armour as he stands
bed("rain_heavy", O_SAID - .35, O_MONT + 4, .28, fi=.3, fo=1.5, off=5)

# ---------------- 5 said + the drop
HITS.append(O_MONT); put(SUB, O_MONT, .6); clip("blast_large", O_MONT + .02, 2.0, .5, fo=1.0)

# ---------------- 6 montage (10 bars)
M = [O_MONT + k * BAR for k in range(10)]
steps(M[0], M[1], .18, .3, "run_steps")
gallop(M[1], M[1] + 1.0, .55, off=4.0); clip("cloth", M[1] + .8, .5, .45); clip("tool_clank", M[1] + 1.25, .2, .3, fc=3000); neigh(M[1] + 1.35, .5)   # the horse back, he mounts
clang(M[2] + .38, 0, .9, .1); clang(M[2] + .82, 1, .85, .1); cut(M[2] + 1.18); ow("pain_hurt", M[2] + 1.22, .35, .2, rate=.9)   # the duel
clip("body_fall", M[2] + 1.55, .6, .5, fc=2000); neigh(M[2] + 1.45, .4, d=1.0, rate=1.05)
for k, at in enumerate((.3, .85, 1.35)): gate(M[3] + at, (0, 1, 2)[k], (.9, .95, 1.1)[k])     # the gate
steps(M[4], M[4] + 1.2, .3, .3, "footsteps_wet"); cut(M[4] + 1.25, .6); ow("scream_man", M[4] + 1.3, .4, -.2, d=.8); clip("body_fall", M[4] + 1.7, .4, .4, fc=1800)
for k, at in enumerate((.3, .45, .68, .85, 1.0)): clang(M[5] + at, k, .7, (-.35, .35)[k % 2])  # the courtyard
cut(M[5] + 1.05, .55); cut(M[5] + 1.25, .6); ow("pain_hurt", M[5] + 1.1, .3, .3); ow("pain_scream1", M[5] + 1.3, .3, -.3, d=.6)
steps(M[5] + 1.2, M[6], .16, .25, "run_steps")
clip("mud_move", M[6] + .4, .9, .5, fc=2500); clip("cloth", M[6] + 1.0, .5, .4)
steps(M[7], M[8], .2, .32, "run_steps"); clang(M[7] + 1.2, 2, .35, .5)
for at in (.45, 1.1): clip("cloth", M[8] + at, .4, .45)
HITS.append(M[9] + .85); clip("tool_clank", M[9] + .85, .3, .6, fc=3000); clip("dough_thud", M[9] + .85, .5, .7, fc=1500); put(SUB, M[9] + .85, .55)   # PLANTED in the stone
bed(x14("PICK_battle"), O_MONT, O_SUN, .3, fi=.2, fo=1.5, off=0)

# ---------------- 7 sunrise: cheering
clip("crowd_cheer_long", O_SUN + .1, TOTAL - O_SUN - .2, .45, off=0, fo=1.6)
bed("wind_night", O_SUN, TOTAL, .12, fi=.8, fo=1.0)

# ---------------- voices: David (speech) + the Erwin takes (ADVANCE, COMMANDER ERWIN, I SAID ADVANCE)
cur[0] = VO
V = A13 + "voice/"; V14 = A14 + "voice/"
def room(x, g):
    x = x / np.abs(x).max() * .6; y = x.copy()
    for d, k in ((.045, .14), (.11, .07)): n = int(d * SR); y[n:] += x[:-n] * k
    return y * g
put(room(read_any(V + "PICK_speech.wav"), 1.0), O_SP + 1.45)
put(room(read_any(V14 + "PICK_advance.wav"), 1.1), O_CH + .8)
erw = room(read_any(V14 + "PICK_commander_erwin.wav"), .95); put(low(erw, 2200) * .6 + erw * .5, H + .8)   # through his ringing ears
said = room(read_any(V14 + "PICK_said.wav"), 1.1); t_said = H + 3.9
mix_e = env(len(said), [(0, 1), ((O_SAID - t_said) - .4, 1), (O_SAID - t_said, 0)])
put(low(said, 900) * mix_e + said * (1 - mix_e) + said * mix_e * .35, t_said)
cur[0] = FX
# ---------------- music
SONG = LIB + "music/electrosouls_hardx.mp3"; has = "nomusic" not in sys.argv; mus = np.zeros((N, 2))
g = np.ones(N)
for t0 in HITS:
    k = np.ones(N); m = (ts >= t0 - .02) & (ts < t0 + .5); k[m] = .6 + .4 * ((ts[m] - t0 + .02) / .52) ** 2; g = np.minimum(g, k)
if has:
    S0 = 43.35 - O_MONT                                               # video 0 = song 16.85: the drop on the montage cut
    a = read_any(SONG, 0, 80); P = lambda t: int(round(t * SR))
    y = a[P(S0):P(S0) + N]; mus[:len(y)] = y
    full = env(N, [(0, .95), (O_SP - .2, .95), (O_SP + .6, .3), (O_CH - .3, .3), (O_CH, 1.0), (BOOM - .001, 1.0), (BOOM, 0), (O_SAID - .05, 0), (O_SAID + .1, .85),
                   (O_MONT - .01, .85), (O_MONT, 1.1), (O_SUN, 1.0), (TOTAL - 1.2, .9), (TOTAL, 0)])
    mus *= full * g[:, None]
# the speech: music and effects make room for his voice
duck = env(N, [(0, 1), (O_SP + 1.3, 1), (O_SP + 1.45, .7), (O_SP + 9.3, .7), (O_CH, 1)])
CROWD[int(BOOM * SR):int((BOOM + .004) * SR)] *= 0                    # (already cut; a hard edge)
mix = (mus * .5 + FX * .8 * duck + CROWD * .8 + VO * 1.25) * .6
fade = env(N, [(0, 1), (TOTAL - 1.1, 1), (TOTAL, 0)]); mix *= fade
pk = np.abs(mix).max(); aa = np.abs(mix); o = aa > .7; mix[o] = np.sign(mix[o]) * (.7 + .2 * np.tanh((aa[o] - .7) / .2))
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("total %.3f s; drop at %.3f; peak before limit %.2f, limited %.3f%%" % (TOTAL, O_MONT, pk, 100 * o.mean()))
print("loudness per second:", " ".join("%d" % (20 * np.log10(np.sqrt((mix[s * SR:(s + 1) * SR] ** 2).mean()) + 1e-5)) for s in range(int(TOTAL))))
