"""Day 13 mix v2 = v1 with the two hook screams moved to the new hits (0.50 and 1.00 s) of the redrawn wide shot. Nothing else differs.
ELECTROSOULS "HARDx" in one unedited take, video 0 = song 16.85, so the DROP (song 43.35) lands on the montage cut = "GODDAMMIT!!".
  hook     loud music, MG fire, blasts, screams, rain
  speech   music low under his voice (ElevenLabs "David", energetic), distant blasts, the ladder
  charge   music up, "ADVAAANCE!!", the army roar (ElevenLabs SFX #2) as the line goes over, run + blasts
  hit      the blast CUTS everything (music, roar, his shout) -> ear ringing, heartbeat, muffled battle; "I SAID ADVANCE..."
  said     the pre-drop bar comes back
  montage  drop: "GODDAMMIT!!" + roar + battle hits on every bar
  sunrise  cheering, music to the end, fade
Usage: python -I audio/quiet_day13_mix.py <out.wav> [nomusic]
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

# ---------------- 1 hook (0-7.5): we're losing
bed("rain_heavy", 0, BOOM, .32, fi=.05, fo=.02)
bed("war_field", 0, O_SP + .5, .35, fi=.05, fo=.8)
B1 = O_HOOK
mg(B1 + .05, B1 + 1.8, .32, .35)
blast(B1 + .3, "blast_field", .75, .25)
ow("pain_scream1", B1 + .52, .4, .2, d=.8, rate=1.05); ow("pain_hurt", B1 + 1.02, .4, -.1, rate=.95)
clip("bullet_by", B1 + .5, .6, .3, p=-.4); clip("bullet_by2", B1 + 1.3, .6, .3, p=.4)
B2 = O_HOOK + BAR                                                     # the shell on our parapet
blast(B2 + .4, "shell_near", 1.0, 0, sub=.5); clip("blast_large", B2 + .4, 1.6, .55, fo=.6)
ow("scream_man", B2 + .44, .5, -.2, d=.9); clip("body_fall", B2 + .95, .7, .7, fc=2400)
clip("drag_dirt", B2 + .55, 1.0, .35, fc=3000)                        # sandbags + dirt coming down
B3 = O_HOOK + 2 * BAR                                                 # the kid, shaking
blast(B3 + .5, "shell_mid", .7, -.3, sub=.35); blast(B3 + 1.4, "blast_far", .7, .3, sub=.25)
clip("drag_dirt", B3 + .6, 1.2, .3, fc=2500); clip("panting", B3 + .1, 1.7, .32, off=0, fc=4000)
B4 = O_HOOK + 3 * BAR                                                 # slow motion: the flag-bearer, the flag
clip("rifle_shot", B4 + .2, .6, .75, fc=4000); ow("cry_pain", B4 + .32, .55, d=1.1, rate=.9, fc=3000)
clip("cloth", B4 + 1.0, .5, .4); clip("body_fall", B4 + 1.4, .8, .6, fc=1800)
HITS.append(B4 + 1.53); clip("water_splash", B4 + 1.53, .7, .45, fc=2200); clip("mud_move", B4 + 1.53, .8, .5, fc=2000); put(SUB[:int(1.2 * SR)], B4 + 1.53, .3)

# ---------------- 2 speech (7.5-16.87): his voice up front
S = O_SP
for i in range(5): clip("footsteps_wet", S + .05 + .26 * i, .25, .3, off=.2 + .31 * (i % 4), fc=3000)   # the ladder rungs
clip("cloth", S + 1.3, .6, .45); clip("drag_dirt", S + 1.35, .5, .25, fc=2500)                         # hauls himself over
for at, g, p in ((.9, .4, .4), (3.1, .35, -.4), (5.0, .32, .3), (9.05, .38, -.2)): blast(S + at, "blast_far", g, p, sub=.12)
bed("rain_light", S, O_CH, .18, fi=.5, fo=.1)
bed("guns_far", S + .2, O_CH + .1, .16, fi=.8, fo=.1)

# ---------------- 3 charge (16.87-20.63)
C = O_CH
clip("gun_click", C + .3, .3, .5)                                     # draws the pistol
clip("whoosh_soft", C + .62, .4, .35)                                 # thrusts it to the sky
clip("cloth", C + 1.45, .4, .35)
steps(C + 1.6, BOOM, .2, .32)                                         # boots in the mud
blast(C + BAR + .35, "blast_medium", .55, .4, sub=.2); blast(C + BAR + 1.15, "blast_mortar", .5, -.3, sub=.2)
clip("bullet_by", C + BAR + .2, .6, .3, p=.3); clip("bullet_by2", C + BAR + .9, .6, .28, p=-.3)
mg(C + BAR + .1, BOOM, .18, .5)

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
clip("cloth", H + 4.45, .4, .35, fc=3000)
bed("rain_heavy", O_SAID - .35, O_MONT + 4, .28, fi=.3, fo=1.5, off=5)  # the world comes back for the line

# ---------------- 5 said + the drop
HITS.append(O_MONT); put(SUB, O_MONT, .6); clip("blast_large", O_MONT + .02, 2.0, .55, fo=1.0)

# ---------------- 6 montage (10 bars)
M = [O_MONT + k * BAR for k in range(10)]
steps(M[0], M[1], .18, .3, "run_steps"); mg(M[0] + .3, M[0] + 1.3, .14, .5)
clip("rifle_shot", M[1] + .3, .5, .35, p=.3, fc=4500); clip("rifle_shot", M[1] + .9, .5, .3, p=-.3, fc=4500); steps(M[1] + .1, M[2], .42, .3)   # he limps on
mg(M[2], M[2] + 1.1, .22, .5); clip("whoosh_soft", M[2] + .42, .5, .35); clip("tool_clank", M[2] + 1.05, .2, .3, fc=3000)
blast(M[2] + 1.15, "blast_grenade", .95, .1, sub=.45)                  # the nest goes up
clip("car_engine_fail", M[3], 1.9, .35, off=.0, fc=500); blast(M[3] + 1.25, "shell_hard", .9, 0, sub=.5)   # the tank's gun
for at in (.25, .55, .85): clip("body_fall", M[4] + at + .42, .5, .5, fc=2500); ow("pain_hurt", M[4] + at + .45, .25, .3, rate=1.1)
clip("rifle_shot", M[4] + .3, .4, .3, p=.4, fc=4500)
for k, at in enumerate((.32, .38, .5)): clip("tool_clank", M[5] + at, .25, .3, p=(-.3, 0, .3)[k], fc=3500)   # rifles thrown down
steps(M[5] + .95, M[6], .16, .25, "run_steps")
clip("mud_move", M[6] + .4, .9, .5, fc=2500); clip("cloth", M[6] + 1.0, .5, .4)   # the flag pulled out of the mud
steps(M[7], M[8], .2, .32, "run_steps"); blast(M[7] + .9, "blast_far", .45, -.4, sub=.15)
for at in (.45, 1.1): clip("cloth", M[8] + at, .4, .45)               # hand to hand
HITS.append(M[9] + .85); clip("dough_thud", M[9] + .85, .5, .8, fc=1500); put(SUB, M[9] + .85, .55); clip("mud_move", M[9] + .87, .6, .35)   # PLANTED
bed("war_field", O_MONT, O_SUN, .22, fi=.2, fo=1.5, off=40)

# ---------------- 7 sunrise: cheering
clip("crowd_cheer_long", O_SUN + .1, TOTAL - O_SUN - .2, .45, off=0, fo=1.6)
bed("wind_night", O_SUN, TOTAL, .12, fi=.8, fo=1.0)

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
