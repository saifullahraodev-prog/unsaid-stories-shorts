"""Day 15 REMAKE, whole film. The fight part = the approved test mix (its lines are run unchanged, moved to its place in the film).
Song: "Mortals", its drop stays on the tank; piano for home and the goodbye. The jets are made here (filtered noise), no recording yet. No voices yet.
Usage: python -I audio/quiet_day15r_full_mix.py <out.wav>
"""
import sys, glob
D = dict(H1=1.5, H2=1.5, H3=1.4, P1=2.2, P2=1.7, P3=1.6, F=11.9, R1=2.35, R2=1.5, S1=2.4, S2=1.2, S3=1.9, J1=.85, J2=1.2, J3=2.7, J4=1.8, T1=2.4, T2=1.5, T3=1.4, T4=2.6, T5=1.3, E1=2.3, E2=1.7, E3=1.3)
A, t_ = {}, 0.0
for k_, d_ in D.items(): A[k_] = t_; t_ += d_
END = t_
src = open("audio/quiet_day13_mix_v3.py", encoding="utf8").read().split("# ---------------- 1 opening")[0].replace("O = np.concatenate([[0], np.cumsum(FR)]) / 30", "O = np.array([0, 1, 2, 3, 4, 5, 6, END])")
exec(src)
# ---- the approved fight, moved
OFF = A["F"]; put0 = put
def put(x, t, g=1.0, p=0.0): put0(x, t + OFF, g, p)
test = open("audio/quiet_day15r_test_mix.py", encoding="utf8").read()
fight = test.split("BM = 60 / 89.1;")[1].split("# music: silence before")[0]
TOTAL_FILM = TOTAL; TOTAL = 11.9; exec("BM = 60 / 89.1;" + fight); TOTAL = TOTAL_FILM; HITS[:] = [h + OFF for h in HITS]; BOOM_F = BOOM + OFF
OFF = 0.0
BN = lambda n: A["R1"] + 2.573 + BM * (14 + n) - 11.9
h = lambda s, t: A[s] + t
# ---- home
bed("rain_light", 0, A["P1"], .22, fi=.02, fo=.3); one("paper", .02, .5, d=.5); clip("cloth", .1, .5, .25)
one("exhale_soft", h("H2", .3), .5, d=.6); one("mug_set", h("H2", .75), .25, d=.3, rate=1.2); one("mug_set", h("H2", 1.05), .3, d=.3, rate=1.3); one("mug_set", h("H3", .25), .3, d=.3, rate=1.25)
clip("heartbeat", h("H2", .4), 2.4, .6, fo=.3); clip("swell_reverse", A["P1"] - 1.3, 1.3, .7, off=max(0, len(snd("swell_reverse")) / SR - 1.3), fo=.02)
# ---- pinned
bed("war_field", A["P1"], A["F"], .3, fi=.03, fo=.3, off=20); one("boom_soft", A["P1"], .8, d=1.2)
tk = snd(P13 + "tank.wav"); q = int(1.0 * SR); y = tk[q:q + int(5.4 * SR)]; y = np.tile(y, (int(5.4 * SR) // max(1, len(y)) + 1, 1))[:int(5.4 * SR)]
put(low(y / np.abs(y).max(), 2500) * env(len(y), [(0, .12), (2.2, .3), (2.3, .3), (3.8, .4), (4.0, .55), (5.3, .6), (5.4, 0)]), A["P1"], .55, .3)
for i in range(3): grunt("pain_choke", h("P1", .08 + .35 * i), .22, d=.3, p=-.3, rate=1 + .05 * i); clip("drag_dirt", h("P1", .06 + .35 * i), .28, .35, p=-.3)
clip("panting", h("P1", 1.1), .6, .4, off=.4, fc=4000, p=-.3)
steps(h("P1", .1), A["P2"], .3, .22); clip("heartbeat", A["P2"], 1.7, .9, fo=.2)
for i in range(4): one("stamp", h("P2", .12 + .42 * i), .35 + .12 * (i in (1, 2)), d=.3, p=.4 - .15 * i, fc=1600)
one("voice_mumble", h("P3", .4), .5, d=.5, p=.4, fc=3000, rate=1.15); one("gun_click", h("P3", .72), .7, d=.25, p=.4); one("gun_click", h("P3", .84), .5, d=.25, p=.6, rate=1.1); one("ratchet", h("P3", .85), .3, d=.6, p=.5, rate=.6)
# ---- the lever
bed("war_field", A["R1"], A["T1"], .2, fi=.1, fo=.2, off=10); bed("fire_crackle", A["R1"], A["J2"], .26, fi=.05, fo=.4)
one("tool_clank", h("R1", .1), .6, d=.3, rate=.8, p=.3); clip("rope_creak", h("R1", .5), 1.3, .6, p=.2); grunt("pain_groan", h("R1", .55), .34, d=1.1, p=.4); clip("drag_dirt", h("R1", 1.05), .8, .6, p=-.2)
one("box_drop", BN(3), 1.1, d=.7, rate=.6); blast(BN(3), "blast_medium", .28, 0, sub=.3, d=.5); clip("exhale_soft", BN(3) + .15, .4, .4, p=-.3)
clip("cloth", h("R2", .05), .4, .5); clip("cloth", h("R2", .5), .4, .4); steps(h("R2", .4), h("R2", 1.0), .2, .25); one("punch_hit2", BN(5), 1.3, d=.2); one("dough_thud", BN(5), .9, d=.25, fc=1200); big(BN(5))
# ---- the secret bullet
steps(h("S1", .05), h("S1", .6), .2, .3); one("gun_click", h("S1", .36), .8, d=.25, p=.5, rate=1.2); grunt("d12_hero_roar", h("S1", .46), .3, d=.35); clip("cloth", h("S1", .6), .4, .6)
one("dough_thud", h("S1", .73), .9, d=.3, p=-.2); fall(h("S1", 1.14), .8, -.5)
one("pistol_shot", BN(7), 1.15, d=.9, p=.4); one("punch_hit", BN(7) + .02, .9, d=.3); put(SUB[:int(1.2 * SR)], BN(7), .4); big(BN(7)); grunt("pain_hurt", BN(7) + .12, .42, d=.45)
rifle(BN(8), 0, .9); rifle(BN(8) + .12, 0, .9); big(BN(8)); fall(BN(8) + .22, .6, .5)
clip("heartbeat", A["S2"], 1.25, 1.1, fo=.2); clip("panting", A["S2"], .5, .4, off=.4, fc=4000); one("cloth", BN(10) - .2, 1.1, d=.3); one("watch_clasp", BN(10), 1.6, d=.3, rate=.85); one("gun_click", BN(10), .9, d=.2, rate=.8); big(BN(10))
clip("cloth", h("S3", .1), .4, .4); steps(h("S3", 1.35), A["J1"], .17, .4, "run_steps")
# ---- the jets
one("radio_hiss", h("J1", .22), .8, d=.7, p=.1); one("watch_clasp", h("J1", .25), .6, d=.2, rate=1.3); one("whisper_man", h("J1", .32), .5, d=.5, rate=1.05, fc=3500); one("pain_groan", A["J1"], .2, d=.3)
def jet(t, g, p, k):                                                  # a pass: rising hiss, the crack of the pass, a falling low roar
    n = int(3.0 * SR); r = np.random.default_rng(k); w = r.standard_normal((n, 2)); ts = np.arange(n) / SR - 1.0
    hi = w - low(w, 1500); hi = low(hi, 6000); lo = low(low(w, 420), 420); mid = low(w, 1600)
    a = np.exp(-((ts - .0) / np.where(ts < 0, .38, .16)) ** 2)[:, None]; b = np.where(ts < 0, np.exp(-(ts / .22) ** 2), np.exp(-ts / .75))[:, None]
    x = hi * a * .5 + mid * b * 1.0 + lo * b * 5.0; put(x / np.abs(x).max() * env(n, [(0, 0), (.3, 1), (2.4, 1), (3.0, 0)]), t - 1.0, g, p)
jet(BN(16), .95, .15, 3); jet(BN(16) + .14, .7, -.2, 4); big(BN(16)); steps(A["J2"], BN(23), .155, .42, "run_steps")
HT = [h("J3", .12), BN(18), BN(19), BN(20)]
for i, a in enumerate(HT):
    clip("whoosh_soft", a - .3, .32, 1.3, p=.3, rate=1.6 - .1 * i); blast(a, ("blast_large", "blast_grenade")[i % 2], (.75, .95, .9, 1.05)[i], .4 - .1 * i, sub=.55, d=1.8); blast(a + .01, "shell_hard", .5, .3, sub=0, d=.8)
grunt("pain_choke", h("J3", 1.55), .42, d=.4, p=.2); clip("panting", h("J3", .5), .9, .4, off=.4, fc=4500)
grunt("d12_hero_roar", BN(22) - .2, .4, d=.45, p=.2); one("dough_thud", BN(22), .9, d=.3); one("punch_hit2", BN(22) + .44, .7, d=.2, fc=1800)
clip("whoosh_soft", BN(23) - .32, .33, 1.6, p=.2, rate=1.4); blast(BN(23), "blast_large", 1.25, 0, sub=.9, d=3.4); blast(BN(23) + .02, "shell_hard", .9, 0, sub=0, d=1.5)
# ---- the goodbye: ringing ears, dust, then almost nothing
n = int(3.2 * SR); ts = np.arange(n) / SR; put(np.repeat((np.sin(2 * np.pi * 4300 * ts) * .5 + np.sin(2 * np.pi * 4312 * ts) * .5)[:, None], 2, 1) * env(n, [(0, 0), (.3, .06), (1.2, .035), (3.2, 0)]), A["T1"] - .1)
bed("wind_night", A["T1"], A["E1"], .22, fi=.5, fo=.6, fc=1200); bed("war_field", A["T1"], A["E1"], .07, fi=.5, fo=.5, off=5, fc=500)
for a in (.28, .7): grunt("pain_choke", h("T1", a), .3, d=.22, rate=.92)
clip("exhale_soft", h("T1", 1.25), .7, .5, rate=1.15); one("boom_soft", h("T2", .02), .9, d=1.2); clip("drag_dirt", h("T3", .28), .7, .4); clip("cloth", h("T3", .85), .4, .4)
clip("heartbeat", A["T2"], 1.0, 1.0, fo=.1); clip("heartbeat", h("T3", .3), 1.0, .85, fo=.1); clip("heartbeat", h("T4", .1), 1.0, .65, fo=.1); one("cloth", h("T4", .4), .3, d=.4); one("sigh", h("T4", 1.55), .4, d=.6)
one("dough_thud", h("T4", 2.02), .5, d=.3, fc=1200); clip("crying_soft", h("T5", .05), 1.2, .5, fo=.35)
# ---- now
bed("rain_light", A["E1"] - .3, END, .22, fi=.4, fo=.05); one("paper", h("E3", .05), .3, d=.4); clip("sigh", h("E1", .15), .6, .25)
# ---- music
ts = np.arange(N) / SR; g = np.ones(N)
for t0 in HITS:
    k = np.ones(N); m = (ts >= t0 - .02) & (ts < t0 + .5); k[m] = .5 + .5 * np.clip((ts[m] - t0 + .02) / .52, 0, 1) ** 1.5; g = np.minimum(g, k)
song = [p for p in glob.glob(LIB + "music/*") if "Mortals" in p][0]; s0 = 65.66 - (BOOM_F - A["P1"]); L = BN(23) + .06 - A["P1"]
x = read_any(song, s0, L)[:int(L * SR)]; print("Mortals used %.1f-%.1f s, got %.1f s" % (s0, s0 + L, len(x) / SR))
M = np.zeros((N, 2)); i = int(A["P1"] * SR); M[i:i + len(x)] = x * env(len(x), [(0, .15), (.5, .7), (A["F"] - A["P1"], .9), (BOOM_F - A["P1"] - .01, .9), (BOOM_F - A["P1"], 1.05), (L - .05, 1.05), (L, 0)])
JM = BN(16) - .173; j = int(JM * SR); x2 = read_any(song, 65.66, BN(23) + .06 - JM); i2 = int((BN(23) + .06) * SR); x2 = x2[:i2 - j]      # the song starts again on its drop when the jets pass
M[j:] = 0; M[j:j + len(x2)] = x2 * env(len(x2), [(0, 1), (.01, 1.05), (len(x2) / SR - .05, 1.05), (len(x2) / SR, 0)])
M *= env(N, [(0, 1), (A["S2"] - .1, 1), (A["S2"] + .1, .3), (A["S3"] - .1, .3), (A["S3"] + .25, .9), (h("S3", .7), .9), (END, .9)])      # quiet for his secret
M *= g[:, None]
P = LIB + "music/piano_emotional.mp3"
def piano(t0, t1, ss, g0, fi, fo):
    y = read_any(P, ss, t1 - t0); y = y[:N - int(t0 * SR)]; L = len(y) / SR; i = int(t0 * SR); M[i:i + len(y)] += y * env(len(y), [(0, 0), (fi, g0), (L - fo, g0), (L, 0)])
piano(0, A["P1"], .75, 1.5, .02, .4); piano(h("T1", 1.0), END, 0.0, 2.5, .3, .15)
mix = (M * .95 + FX * .8) * .74
rms = lambda x, t, d=.07: 20 * np.log10(np.sqrt((x[int(t * SR):int((t + d) * SR)] ** 2).mean()) + 1e-6)
print("effect over music, dB:", {n: round(rms(FX * .8, t) - rms(M * .95, t), 1) for n, t in dict(slab=BN(3), clasp=BN(5), pistol=BN(7), rifle=BN(8), buckle=BN(10), jets=BN(16), b1=HT[0], b2=HT[1], b3=HT[2], b4=HT[3], shove=BN(22), last=BN(23)).items()})
pk = np.abs(mix).max(); aa = np.abs(mix); o = aa > .7; mix[o] = np.sign(mix[o]) * (.7 + .2 * np.tanh((aa[o] - .7) / .2))
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("length %.3f, peak before limit %.2f, limited %.2f%%" % (END, pk, 100 * o.mean())); print("level per second:", " ".join("%d" % rms(mix, s, .9) for s in range(int(END))))
