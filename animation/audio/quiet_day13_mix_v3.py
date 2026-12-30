"""Day 13 REMAKE mix v3: every shot, blow, bullet and blast of the new pictures. Music, voices, roar and their timing = quiet_day13_mix_v2.py, unchanged.
New sounds the owner picks in ElevenLabs: 3_audio/sfx/PICK_{mg,clash,armour,tank}.wav; while one is missing a library stand-in plays and the script says so.
Usage: python -I audio/quiet_day13_mix_v3.py <out.wav> [nomusic]
"""
import sys, wave, subprocess
import numpy as np
SR = 48000; LIB = "D:/shorts/_SoundLibrary/"; A13 = "D:/shorts/Day13_Advance/3_audio/"
FR = [225, 281, 113, 148, 28, 563, 143]                              # D13M frames at 30 fps (hook speech charge hit said montage sunrise)
O = np.concatenate([[0], np.cumsum(FR)]) / 30
O_HOOK, O_SP, O_CH, O_HIT, O_SAID, O_MONT, O_SUN, TOTAL = O
N = int(round(TOTAL * SR)); BAR = 1.875
BOOM = O_HIT + 0.12                                                   # the shell beside him: everything cuts here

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


# ================= remake helpers =================
import os
P13 = A13 + "sfx/PICK_"; have = {k: os.path.exists(P13 + k + ".wav") for k in ("mg", "clash", "armour", "tank")}
print("stand-ins still used for:", [k for k in have if not have[k]] or "none")
S13 = [0, 1.875, 3.75, 5.625, 7.5, 9.375, 11.25, 13.125, 16.875, 20.625, 25.545, 26.475] + [26.475 + 1.875 * k for k in range(1, 11)]   # the cuts of the joined film
BT = BAR / 4
def norm(n): x = lead(n); return x / max(1e-6, np.abs(x[:int(.6 * SR)]).max()) * .8
def one(n, t, g, d=.6, p=0.0, fc=None, rate=1.0, fo=.15, skip=0.0):   # one sound, its first peak on t, level-matched
    x = norm(n)[int(skip * SR):]
    if rate != 1.0: x = x[np.arange(0, len(x) - 1, rate).astype(int)]
    x = x[:int(d * SR)]
    if fc: x = low(x, fc)
    L = len(x) / SR; put(x * env(len(x), [(0, 1), (max(.006, L - fo), 1), (L, 0)]), t, g, p)
def big(t): HITS.append(t)                                            # the music steps back for it
def rifle(t, p=0.0, g=.62, near=True):
    one("rifle_shot", t, g, d=.9 if near else .5, p=p, fc=None if near else 3200, rate=1.0 if near else 1.12, fo=.5)
    if near: one("punch_hit2", t, g * .5, d=.2, p=p, fc=400)
def onsets(x, gap, thr=.35):                                          # separate blows inside one take
    a = np.abs(x).max(1); w = SR // 200; e = np.array([a[i:i + w].max() for i in range(0, len(a), w)]); o, last = [], -9
    for i, v in enumerate(e):
        if v > thr * e.max() and i / 200 - last > gap and (i == 0 or v > 1.8 * e[max(0, i - 6):i].mean() + 1e-4): o.append(i / 200); last = i / 200
    return o
def gunfire(t0, t1, g, p, fc=None):
    if not have["mg"]: return mg(t0, t1, g, p)
    t, k = t0, 0                                                      # the take = two bursts (0.19-1.5 s, 4.155-4.95 s); slowed 6% it fires every 0.0785 s, like the tracers
    while t < t1 - .15:
        a, L = ((.186, 1.36), (4.151, .84))[k % 2]; x = snd(P13 + "mg.wav")[int(a * SR):int((a + L) * SR)]; x = x[np.arange(0, len(x) - 1, .936).astype(int)][:int((t1 - t) * SR)]
        if fc: x = low(x, fc)
        L = len(x) / SR; put(x * env(len(x), [(0, 1), (L - .05, 1), (L, 0)]), t, g * 1.7, p); t += L + .13; k += 1
def clash(t, g=.8, p=0.0, k=1):                                       # k 0 = the hard blow of the take, 1 = the lighter one
    if have["clash"]:
        x = snd(P13 + "clash.wav"); o = onsets(x, .3) or [0]; a = o[k % len(o)]; b = x[max(0, int((a - .004) * SR)):int((a + .5) * SR)]
        put(b / np.abs(b).max() * .8 * env(len(b), [(0, 1), (len(b) / SR - .25, 1), (len(b) / SR, 0)]), t, g, p)
    else: one("tool_clank", t, g, d=.25, p=p); one("box_drop", t, g * .6, d=.25, p=p)
def round_in(t, g=.3, p=0.0):                                         # a bullet into earth or a sandbag
    one("bullet_by" if int(t * 100) % 2 else "bullet_by2", t - .045, g * .7, d=.3, p=p); one("punch_hit2", t, g, d=.16, p=p, fc=1400)
def past(t, g=.26, p=0.0): one("bullet_by2" if int(t * 100) % 2 else "bullet_by", t, g, d=.45, p=p)
def blow(t, g=.9, p=0.0): one("punch_hit", t, g, d=.35, p=p); one("dough_thud", t, g * .6, d=.3, p=p, fc=900); big(t)
def slam(t, g=1.0, p=0.0): one("punch_hit", t, g, d=.35, p=p, rate=.8); one("box_drop", t, g * .9, d=.4, p=p); one("blast_medium", t, g * .3, d=.3, p=p, fc=300); big(t)
def fall(t, g=.5, p=0.0): one("body_fall", t, g, d=.6, p=p, fc=2600)
def grunt(n, t, g=.34, d=.4, p=0.0, rate=1.0, fc=5000): one(n, t, g, d=d, p=p, rate=rate, fc=fc)

# ---------------- 1 opening (0-7.5): the attack that fails
bed("rain_heavy", 0, BOOM, .32, fi=.05, fo=.02)
bed("war_field", 0, O_SP + .5, .35, fi=.05, fo=.8)
A = S13[0]                                                            # 1 the wide attack
rifle(A + .14, .3, .55); rifle(A + .3, -.2, .3, False); rifle(A + .64, -.2, .3, False); rifle(A + .94, -.1, .55); rifle(A + 1.64, .35, .5)
gunfire(A + .3, A + 1.86, .24, .5, 4500)
for a in (.34, .42, .88, .96, 1.06, 1.14, 1.22, 1.46, 1.54, 1.72, 1.8): round_in(A + a, .22, .2 - .3 * (a > 1 and a < 1.3))
one("punch_hit2", A + .5, .5, d=.2); ow("pain_scream1", A + .52, .4, .2, d=.8, rate=1.05); one("punch_hit2", A + 1.0, .5, d=.2); ow("pain_hurt", A + 1.02, .4, -.1, rate=.95)
fall(A + .95, .4, .2); clip("water_splash", A + 1.35, .5, .5, p=.3, fc=4000); fall(A + 1.45, .4, -.1)
A = S13[1]                                                            # 2 one saves another
steps(A, A + .33, .15, .3); grunt("pain_hurt", A + .33, .3); blow(A + BT, .6); fall(A + .82, .7)
blast(A + 2 * BT, "shell_near", 1.0, 0, sub=.5); clip("blast_large", A + 2 * BT, 1.6, .55, fo=.6); one("bone_crack", A + 2 * BT + .05, .45, d=.4); one("box_drop", A + 2 * BT + .12, .5, d=.4)
clip("drag_dirt", A + 1.05, .8, .4, fc=3000); fall(A + 1.36, .35, .2); ow("pain_groan", A + 1.5, .3, d=.7, fc=3000)
A = S13[2]                                                            # 3 the scared young soldier
blast(A, "blast_far", .6, .3, sub=.2); blast(A + BT, "shell_mid", .7, -.3, sub=.35); blast(A + 3 * BT, "blast_medium", .65, .3, sub=.3)
clip("drag_dirt", A + BT + .1, .8, .3, fc=2500); clip("panting", A + .1, 1.7, .36, off=0, fc=4000)
A = S13[3]                                                            # 4 the flag bearer
steps(A, A + BT, .16, .32); past(A + .05); round_in(A + .245, .25, .2); round_in(A + .375, .25)
rifle(A + BT - .045, .5, .6, False); blow(A + BT, .75); ow("cry_pain", A + BT + .05, .5, d=.9, rate=.95, fc=4000); one("tool_clank", A + BT + .4, .35, d=.3, p=-.4)
past(A + .7, .22, -.2); clip("mud_move", A + .62, .5, .4, fc=2400); fall(A + .78, .5); clip("cloth", A + 2 * BT, .4, .45); grunt("pain_choke", A + 2 * BT, .36, d=.5)
round_in(A + 1.095, .22, .3); past(A + 1.24, .2); clip("cloth", A + 1.15, .25, .4)
big(A + 3 * BT); clip("water_splash", A + 3 * BT, .7, .5, fc=2200); clip("mud_move", A + 3 * BT, .8, .5, fc=2000); put(SUB[:int(1.2 * SR)], A + 3 * BT, .3); past(A + 1.66, .2)

# ---------------- 2 speech (7.5-16.87): his voice up front, everything else under it
S = O_SP
A = S13[4]; steps(A, A + .72, .24, .34); blast(A + BT, "blast_medium", .45, .4, sub=.15); blast(A + 1.2, "blast_far", .4, -.4, sub=.12)
clip("drag_dirt", A + BT + .1, .6, .25, fc=2500); clip("cloth", A + .8, .3, .4); clip("mud_move", A + 2 * BT, .4, .35, fc=2500); clip("cloth", A + 2 * BT, .4, .5)   # he pulls the boy up
A = S13[5]; one("stamp", A + .06, .3, d=.3, fc=1500); clip("cloth", A + BT - .08, .35, .4); blast(A + 1.0, "blast_far", .3, -.4, sub=.1); clip("cloth", A + 1.0, .8, .25, fc=2500)
A = S13[6]; blast(A + .3, "blast_far", .28, .3, sub=.1); clip("cloth", A + .5, .3, .2)
A = S13[7]; clip("cloth", A + 1.48, .35, .4)
for a, p in ((2.0, -.4), (2.36, .3), (2.72, -.1)): clip("cloth", A + a, .35, .42, p=p); clip("mud_move", A + a + .05, .35, .3, p=p, fc=2500); clip("gun_click", A + a + .25, .25, .28, p=p)   # they stand
clip("cloth", A + 2.9, .35, .4); one("tool_clank", A + 3.28, .3, d=.2, fc=3500); clip("gun_click", A + 3.42, .3, .4); blast(A + 3.3, "blast_far", .3, -.2, sub=.1)
bed("rain_light", S, O_CH, .18, fi=.5, fo=.1)
bed("guns_far", S + .2, O_CH + .1, .16, fi=.8, fo=.1)

# ---------------- 3 charge (16.87-20.63)
C = S13[8]
clip("gun_click", C + .3, .3, .5); clip("cloth", C + .46, .3, .35); clip("whoosh_soft", C + .68, .4, .35)
clip("cloth", C + 1.4, .4, .4); clip("gun_click", C + 1.42, .3, .3, p=-.3); clip("gun_click", C + 1.5, .3, .3, p=.3)
steps(C + 1.5, BOOM, .2, .34); steps(C + 1.6, BOOM, .17, .22, "run_steps")
D = C + BAR
blast(D + .42, "blast_medium", .55, .4, sub=.2); blast(D + 1.2, "blast_mortar", .5, .1, sub=.2)
for a in (2.0, 2.16, 2.42, 2.66, 2.95, 3.2, 3.42, 3.6): round_in(C + a, .24, .3)
for a, p in ((.1, .3), (.72, -.3), (1.38, .3)): past(D + a, .26, p)
gunfire(D + .1, BOOM, .17, .5, 4000)

# ---------------- the army roar (ElevenLabs SFX #2): over the top, then again on the drop
cur[0] = CROWD
R = read_any(A13 + "sfx/PICK_roar.wav")
def roar(t0, t1, off, g, fi=.25, fo=.6):
    x = R[int(off * SR):int(off * SR) + int((t1 - t0) * SR)]; L = len(x) / SR
    put(x * env(len(x), [(0, 0), (fi, 1), (max(fi, L - fo), 1), (L, 0)]), t0, g)
roar(C + 1.15, BOOM, 1.6, .75, fi=.35, fo=.01)                        # cut dead by the blast
roar(O_MONT, O_MONT + 6.5, 2.0, .8, fi=.03, fo=1.5)
roar(O_MONT + 6 * BAR, O_MONT + 8 * BAR, 6.0, .45, fi=.4, fo=.8)       # the hill
roar(O_SUN, TOTAL - .3, 8.0, .25, fi=.5, fo=1.0)
cur[0] = FX

# ---------------- 4 the hit: the blast, then silence; ringing, heartbeat, muffled battle
H = O_HIT
clip("blast_large", BOOM, 2.6, 1.0, fo=1.4); clip("shell_hard", BOOM, 1.5, .7, fo=.6); put(SUB, BOOM, .7)
clip("whoosh_soft", H + .3, .6, .4, rate=.7)
clip("body_fall", H + 1.45, .9, .85, fc=900); clip("mud_move", H + 1.47, 1.0, .5, fc=900); put(SUB[:int(1.0 * SR)], H + 1.45, .35)
ts = np.arange(N) / SR
ring = np.sin(2 * np.pi * 3150 * ts) * .6 + np.sin(2 * np.pi * 3170 * ts) * .4
ring_e = env(N, [(0, 0), (BOOM + .05, 0), (BOOM + .25, .07), (H + 2.5, .05), (O_SAID - .3, .015), (O_SAID, 0)])
put(np.repeat(ring[:, None], 2, 1) * ring_e, 0)
hb = lead("heartbeat")[:int(1.05 * SR)]
for k, t in enumerate(np.arange(H + 1.75, O_SAID - .2, .95)): put(low(hb, 300) * env(len(hb), [(0, 0), (.02, 1), (.85, 1), (1.05, 0)]), t, .8 + .1 * (k % 2))
bed("war_field", BOOM + .4, O_SAID, .22, fi=1.5, fo=.3, off=20, fc=320)   # the battle, far away under water
ow("pain_groan", H + 1.9, .3, d=1.2, fc=700)
clip("mud_move", H + 2.95, .6, .55, fc=2500)                          # the hand claws the mud
clip("cloth", H + 3.3, .5, .4, fc=3000); clip("mud_move", H + 3.35, .7, .35, fc=2000)                 # pushes up
clip("panting", H + 3.4, 1.4, .35, off=.4, fc=1800)
clip("mud_move", H + 4.1, .35, .35, fc=2500); clip("cloth", H + 4.45, .4, .35, fc=3000)
bed("rain_heavy", O_SAID - .35, O_MONT + 4, .28, fi=.3, fo=1.5, off=5)  # the world comes back for the line

# ---------------- 5 said + the drop
HITS.append(O_MONT); put(SUB, O_MONT, .6); clip("blast_large", O_MONT + .02, 2.0, .55, fo=1.0)

# ---------------- 6 the fight (10 bars)
M = S13[11:21]; bed("war_field", O_MONT, O_SUN, .2, fi=.2, fo=1.5, off=40)
A = M[0]                                                              # over the top
for d, p in ((.1, -.2), (.55, -.1), (1.0, 0), (1.45, .1)): clip("cloth", A + d, .3, .35, p=p); one("stamp", A + d + .1, .32, d=.25, p=p, fc=1600); steps(A + d + .3, min(A + d + 1.0, M[1]), .16, .3, "run_steps")
for a, h in ((.12, 0), (.3, 1), (.52, 0), (.78, 1), (1.02, 0), (1.24, 1), (1.55, 0), (1.7, 1)): (round_in(A + a + .045, .28, .3) if h else past(A + a, .26, -.2))
blast(A + .94, "blast_medium", .5, -.5, sub=.2); gunfire(A + .3, A + 1.8, .13, .6, 3500)
A = M[1]                                                              # rifle fight from cover
for a in (.05, .28, .94, 1.2): rifle(A + a, .55, .42, False); round_in(A + a + .04, .34, -.2)
rifle(A + .23, -.1, .45); rifle(A + BT, -.4, .8); big(A + BT); grunt("pain_hurt", A + BT + .06, .3, p=.5, fc=3500); fall(A + BT + .4, .3, .5)
clip("drag_dirt", A + .97, .35, .4, fc=3500); rifle(A + 3 * BT, -.05, .8); big(A + 3 * BT); grunt("cry_pain", A + 3 * BT + .05, .26, d=.4, p=.5, fc=3500, rate=1.1)
steps(A + 1.2, M[2], .16, .28, "run_steps"); rifle(A + 1.64, -.4, .6)
A = M[2]                                                              # the grenade
gunfire(A, A + 1.2, .36, .45)
for i in range(15):
    a = .02 + i * .0785
    if not .24 < a < .66: round_in(A + a + .045, .2, -.25)
clip("gun_click", A + .15, .3, .6, p=-.4); clip("whoosh_soft", A + BT - .28, .6, .5, p=-.1); grunt("pain_hurt", A + BT - .02, .32, p=-.4, rate=.9)
one("tool_clank", A + 2.5 * BT, .6, d=.22, p=.4); blast(A + 3 * BT, "blast_grenade", 1.0, .25, sub=.5); one("shell_hard", A + 3 * BT, .5, d=.9, p=.25, fo=.6); clip("drag_dirt", A + 3 * BT + .15, .3, .35, fc=3500)
A = M[3]                                                              # the tank
if have["tank"]: x = snd(P13 + "tank.wav"); q = int(1.0 * SR); y = x[q:q + int(1.87 * SR)]; put(y / np.abs(y).max() * env(len(y), [(0, 0), (.03, 1), (.85, 1), (1.15, .55), (1.75, .55), (1.87, 0)]), A, .5, -.1)
else: clip("car_engine_fail", A, 1.86, .45, off=0, fc=600); steps(A, A + .85, .11, .12, "tool_clank")
gunfire(A, A + 1.16, .22, .6, 5000)
if have["armour"]:                                                    # one barrage in the take: repeated at slightly different speeds, then its ricochet whines off
    for a, q, rt, L in ((.06, .28, 1.0, .3), (.335, .3, 1.08, .3), (.61, .28, .94, .3), (.885, .3, 1.04, .26), (1.1, .9, 1.0, .5)):
        x = snd(P13 + "armour.wav")[int(q * SR):int((q + L * rt) * SR)]; x = x[np.arange(0, len(x) - 1, rt).astype(int)]; n = len(x) / SR
        put(x * env(len(x), [(0, 0), (.004, 1), (n - .08, 1), (n, 0)]), A + a, .5 if q < .5 else .9, .1)
else:
    for i in range(14):
        if i % 6 != 4: one("tool_clank", A + .06 + i * .0785, .3, d=.09, p=.1, rate=1.3 + .1 * (i % 4))
steps(A, A + .85, .24, .2); F = A + 3 * BT - .015
blast(F, "shell_hard", 1.05, -.05, sub=.55); one("tool_clank", F + .1, .3, d=.3, fc=2500); blast(F + .09, "blast_grenade", .7, .5, sub=0)
A = M[4]                                                              # into their trench
rifle(A + .09, .4, .55); past(A + .1, .35, -.2); slam(A + BT, .85); fall(A + BT, .55); grunt("pain_hurt", A + BT, .3, p=-.2, rate=.85)
clip("cloth", A + .7, .25, .4); clash(A + .76, .5); slam(A + 2 * BT, 1.05, .2); grunt("pain_choke", A + 2 * BT + .03, .4, p=.3)
one("stamp", A + 2.5 * BT, .5, d=.3, p=-.4, fc=2000); blow(A + 3 * BT, 1.15); one("tool_clank", A + 3 * BT, 1.1, d=.25); grunt("pain_hurt", A + 3 * BT + .05, .34, p=.3); clip("drag_dirt", A + 1.55, .3, .3, fc=2500)
A = M[5]                                                              # the one-on-one, two bars
for a in (.12, .3): one("stamp", A + a, .2, d=.2, fc=1200)
clip("whoosh_soft", A + BT - .3, .5, .4, p=.2); clash(A + BT, 2.1, k=0); one("punch_hit", A + BT, .9, d=.3); big(A + BT); grunt("d12_hero_roar", A + BT - .12, .26, d=.4, p=.3)
steps(A + .6, A + .9, .11, .3); slam(A + 2 * BT, 1.15, -.2); grunt("pain_hurt", A + 2 * BT + .03, .38, p=-.2, rate=.95); clip("drag_dirt", A + 2 * BT + .05, .4, .3, fc=2500)
clip("whoosh_soft", A + 3 * BT - .3, .5, .5, p=.2); one("bone_crack", A + 3 * BT, 1.4, d=.5, p=-.2); slam(A + 3 * BT, .85, -.2)
clip("whoosh_soft", A + 5 * BT - .3, .45, .35, p=-.2); blow(A + 5 * BT, 1.0, .1); grunt("pain_choke", A + 5 * BT + .04, .5, d=.5, p=.2); one("tool_clank", A + 5 * BT + .4, .35, d=.3, p=.3)
clip("whoosh_soft", A + 6 * BT - .3, .5, .5); blow(A + 6 * BT, 1.1); one("bone_crack", A + 6 * BT, .7, d=.4); clash(A + 6 * BT, .45); put(SUB[:int(.9 * SR)], A + 6 * BT, .4); grunt("d12_hero_roar", A + 6 * BT - .15, .3, d=.4, p=-.2)
one("dough_thud", A + 3.25, 1.0, d=.5, p=.2); fall(A + 3.25, 1.0, .2); big(A + 3.25); clip("mud_move", A + 3.28, .4, .4, fc=2200); clip("panting", A + 3.2, .55, .35, off=.4, fc=4500, p=-.2)
A = M[7]                                                              # the flag out of the mud
clip("mud_move", A + .02, .4, .4, fc=2400); clip("cloth", A + .24, .25, .35); grunt("pain_groan", A + BT, .34, d=.5, rate=1.15); clip("mud_move", A + BT, .45, .55, fc=2200)
clip("water_splash", A + 2 * BT, .45, .5, fc=2600); one("mud_move", A + 2 * BT, 1.6, d=.5, fc=4000); one("water_splash", A + 2 * BT, 1.2, d=.4); one("dough_thud", A + 2 * BT, 1.3, d=.3); big(A + 2 * BT); clip("whoosh_soft", A + 2 * BT + .1, .5, .4)
one("cloth", A + 3 * BT, 2.0, d=.45); one("stamp", A + 3 * BT, 1.3, d=.3); big(A + 3 * BT)
for a, h in ((.1, 1), (.33, 0), (.66, 1), (.8, 0), (1.12, 1), (1.62, 1)): (round_in(A + a + .045, .26, .3) if h else past(A + a, .24))
A = M[8]                                                              # up the hill
steps(A, M[9], .19, .34, "run_steps"); rifle(A + .23, .1, .75); grunt("pain_hurt", A + .32, .24, p=.5, fc=3500); fall(A + .6, .3, .5)
rifle(A + BT - .045, .55, .55, False); one("punch_hit2", A + BT, .7, d=.25); big(A + BT); grunt("cry_pain", A + BT + .04, .45, d=.7, p=-.1); clip("mud_move", A + .62, .35, .35, fc=2400)
clip("cloth", A + 2 * BT, .3, .5); one("stamp", A + 2 * BT, .35, d=.2, fc=1500); rifle(A + 3 * BT, .1, .8); big(A + 3 * BT); grunt("pain_choke", A + 3 * BT + .08, .26, p=.5, fc=3500)
for a in (.12, .62, .86, 1.1, 1.62): round_in(A + a + .045, .26, -.1)
A = M[9]                                                              # PLANTED
steps(A, A + BT, .17, .34, "run_steps"); past(A + .16, .26, .2); past(A + .36, .26, -.2); round_in(A + .22, .26)
clip("cloth", A + BT, .3, .5); one("stamp", A + BT, .3, d=.2, fc=1500); clip("whoosh_soft", A + 2 * BT - .32, .5, .55); grunt("d12_hero_roar", A + 2 * BT - .12, .3, d=.5)
big(A + 2 * BT); one("dough_thud", A + 2 * BT, 1.0, d=.6, fc=1500); one("stamp", A + 2 * BT, .8, d=.4); put(SUB, A + 2 * BT, .55); clip("mud_move", A + 2 * BT + .02, .6, .45)
one("cloth", A + 3 * BT, .7, d=.45); clip("crowd_cheer", A + 3 * BT, .5, .3, fo=.2)

# ---------------- 7 sunrise: cheering
clip("crowd_cheer_long", O_SUN + .1, TOTAL - O_SUN - .2, .45, off=0, fo=1.6)
bed("wind_night", O_SUN, TOTAL, .12, fi=.8, fo=1.0)

clip("cloth", S13[21] + 2.35, .35, .3)                                 # his hand on the boy's shoulder

# ---------------- voices (ElevenLabs "David"): a little room, never under the music
cur[0] = VO
V = A13 + "voice/"
def room(x, g):
    x = x / np.abs(x).max() * .6; y = x.copy()
    for d, k in ((.045, .14), (.11, .07)): n = int(d * SR); y[n:] += x[:-n] * k
    return y * g
put(room(read_any(V + "PICK_speech.wav"), 1.0), O_SP + 1.45)
adv = room(read_any(V + "PICK_advance.wav"), 1.05); adv = adv[:int((BOOM - (O_CH + .8)) * SR)]          # cut by the blast
put(adv, O_CH + .8)
said = room(read_any(V + "PICK_said.wav"), 1.1); t_said = O_HIT + 3.655
k_clear = int((O_SAID - t_said) * SR)                                 # muffled while his ears ring, clear by the close-up
mix_e = env(len(said), [(0, 1), ((O_SAID - t_said) - .4, 1), (O_SAID - t_said, 0)])
put(low(said, 900) * mix_e + said * (1 - mix_e) + said * mix_e * .35, t_said)
cur[0] = FX

# ---------------- music
SONG = LIB + "music/electrosouls_hardx.mp3"; has = "nomusic" not in sys.argv; mus = np.zeros((N, 2))
g = np.ones(N)
for t0 in HITS:
    k = np.ones(N); m = (ts >= t0 - .02) & (ts < t0 + .5); k[m] = .5 + .5 * np.clip((ts[m] - t0 + .02) / .52, 0, 1) ** 1.5; g = np.minimum(g, k)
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
