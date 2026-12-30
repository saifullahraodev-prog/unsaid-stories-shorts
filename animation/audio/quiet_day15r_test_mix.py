"""Day 15 REMAKE, test scene mix. Helpers and picked sounds = the approved Day 13 mix v3; times = day15r-fight.ts. Song: "Mortals", its drop (65.66 s) on the tank.
Usage: python -I audio/quiet_day15r_test_mix.py <out.wav>
"""
import sys
src = open("audio/quiet_day13_mix_v3.py", encoding="utf8").read().split("# ---------------- 1 opening")[0]
src = src.replace("O = np.concatenate([[0], np.cumsum(FR)]) / 30", "O = np.array([0, 1, 2, 3, 4, 5, 6, 11.9])")
exec(src)
BM = 60 / 89.1; G = lambda k: 2.573 + BM * k
FIRE, B, BOOM, C, D, BOOM2, E = 1.35, 1.6, 2.4, G(2), G(6), G(7), G(8); SLAM, SLASH, FIST, BUTT = G(9), G(10), G(11), G(12)
bed("war_field", 0, TOTAL, .16, fi=.05, fo=.8, off=40); bed("fire_crackle", BOOM + .3, TOTAL, .3, fi=.4, fo=.8)
# A the window: he runs in, drops to a knee, shoulders it, fires
for a in (.08, .3, .5): one("stamp", a, .4, d=.22, fc=2200)
one("stamp", .68, .55, d=.3, fc=1500); clip("cloth", .5, .4, .5); one("tool_clank", .84, .4, d=.2, rate=1.2); one("gun_click", 1.08, .5, d=.2); clip("tank_dummy" if False else "exhale_soft", 1.0, .3, .25)
blast(FIRE, "shell_hard", .95, 0, sub=.4, d=1.2); clip("whoosh_soft", FIRE + .02, .6, .9, rate=1.3); clip("drag_dirt", FIRE + .1, .4, .3, fc=3000)
# B the tank: engine and turret, rifles on Dad, the rocket passes over, the hit
x = snd(P13 + "tank.wav"); q = int(1.0 * SR); y = x[q:q + int(.8 * SR)]; put(y / np.abs(y).max() * env(len(y), [(0, 0), (.04, 1), (.74, 1), (.8, 0)]), B, .5, .3)
for i, sh in enumerate(((1.7, 1.86, 2.12), (1.8, 1.96, 2.24))):
    for a in sh: rifle(a, .3, .3, False)
for a in (1.76, 1.9, 2.15): round_in(a, .24, -.4)
clip("whoosh_soft", 1.96, .5, 1.1, p=-.2, rate=1.5)
blast(BOOM, "blast_large", 1.15, .2, sub=.8, d=3.2); blast(BOOM + .02, "shell_hard", .8, .1, sub=0, d=1.4); one("tool_clank", BOOM + .04, .8, d=.5, p=.3, rate=.6)
grunt("cry_pain", BOOM + .1, .26, d=.5, p=.2, fc=3500); fall(BOOM + .64, .35, .1); fall(BOOM + .72, .3, .3); steps(BOOM + .2, BOOM + 1.1, .17, .3, "run_steps")
one("box_drop", BOOM + 1.254, .9, d=.6, p=.6, rate=.6); one("tool_clank", BOOM + 1.26, .7, d=.5, p=.6, rate=.55); blast(BOOM + 1.254, "blast_medium", .3, .6, sub=.2, d=.6)
# C to the barrier under fire
steps(C, 4.5, .155, .42, "run_steps"); clip("panting", C + .1, .7, .3, off=.4, fc=4500, p=-.3); clip("drag_dirt", 4.4, .35, .6, fc=3500); one("dough_thud", 4.6, .4, d=.3)
CF, CE = (4.97, 5.08, 5.19), (4.06, 4.2, 4.34, 4.48, 5.27, 5.36, 5.45, 6.05, 6.16)
for i, a in enumerate(CE):
    rifle(a, .5, .45, False)
    if i < 2: past(a + .03, .4, -.3)
    else: round_in(a + .045, .42, -.05); one("tool_clank", a + .05, .12, d=.08, rate=1.6)
for a in CF: rifle(a, -.25, .8)
big(CF[1]); grunt("pain_hurt", 5.17, .32, p=.45, fc=3500); fall(5.6, .35, .5); one("gun_click", 5.6, .6, d=.25, p=-.2)
clip("whoosh_soft", G(5) - .16, .5, .6, p=-.1); grunt("pain_choke", G(5) - .08, .22, d=.25, p=-.3)
# D the grenade
for a in (.02, .13, .24): rifle(D + a, .1, .45, False)
one("tool_clank", D + .26, 1.5, d=.22, rate=1.25, p=.2); one("tool_clank", D + .5, .4, d=.16, rate=1.4, p=.25); steps(D + .36, D + .6, .1, .3)
blast(BOOM2, "blast_grenade", 1.1, .15, sub=.55); one("shell_hard", BOOM2, .55, d=.9, p=.15, fo=.6); grunt("cry_pain", BOOM2 + .05, .26, d=.45, p=.2, fc=3500, rate=1.08); fall(BOOM2 + .6, .35, .4)
# E hand to hand
clip("cloth", E + .02, .5, .4); grunt("pain_choke", E + .06, .4, d=.55, p=-.1, rate=1.05); steps(E + .1, SLAM - .02, .15, .5, "run_steps"); grunt("d12_hero_roar", SLAM - .3, .34, d=.5, p=-.4)
slam(SLAM, 1.25); grunt("pain_hurt", SLAM + .04, .4, p=.2, rate=.88); steps(SLAM + .1, SLAM + .4, .13, .35); one("handle_extend", SLAM + .4, .3, d=.25, p=.3)
clip("whoosh_soft", SLASH - .22, .5, 1.7, p=.1, rate=1.35); one("handle_extend", SLASH - .04, .8, d=.3, p=.1, rate=1.3); clip("cloth", SLASH - .1, .3, .5)
clip("whoosh_soft", FIST - .28, .45, .4, p=-.2); blow(FIST, 1.2, .1); grunt("pain_choke", FIST + .04, .5, d=.5, p=.2, rate=.95); one("tool_clank", FIST + .5, .35, d=.3, p=.1, rate=1.3)
clip("whoosh_soft", BUTT - .3, .5, .5); blow(BUTT, 1.3); one("bone_crack", BUTT, .8, d=.4); clash(BUTT, .5); put(SUB[:int(.9 * SR)], BUTT, .45); grunt("d12_hero_roar", BUTT - .15, .3, d=.4, p=-.2)
one("dough_thud", BUTT + .58, 1.0, d=.5, p=.3); fall(BUTT + .58, .9, .3); big(BUTT + .58); clip("panting", BUTT + .7, .5, .45, off=.4, fc=4500, p=-.2)
# music: silence before the hit is in the song itself
S0 = 65.66 - BOOM; SONG = LIB + "music/Warriyo - Mortals (feat. Laura Brehm) [Edit Audio] - TENESENS.mp3"; ts = np.arange(N) / SR; g = np.ones(N)
for t0 in HITS:
    k = np.ones(N); m = (ts >= t0 - .02) & (ts < t0 + .5); k[m] = .5 + .5 * np.clip((ts[m] - t0 + .02) / .52, 0, 1) ** 1.5; g = np.minimum(g, k)
mus = read_any(SONG, S0, TOTAL + .2)[:N] * env(N, [(0, .9), (BOOM - .01, .9), (BOOM, 1.05), (TOTAL - .9, 1.05), (TOTAL, 0)]) * g[:, None]
mix = (mus * .95 + FX * .8) * .74; mix *= env(N, [(0, 1), (TOTAL - .5, 1), (TOTAL, 0)])
rms = lambda x, t: 20 * np.log10(np.sqrt((x[int(t * SR):int((t + .07) * SR)] ** 2).mean()) + 1e-6)
print("effect over music, dB:", {n: round(rms(FX * .8, t) - rms(mus * .95, t), 1) for n, t in dict(fire=FIRE, boom=BOOM, turret=BOOM + 1.26, shot=CF[1], clink=D + .26, boom2=BOOM2, slam=SLAM, slash=SLASH - .05, fist=FIST, butt=BUTT, fall=BUTT + .58).items()})
pk = np.abs(mix).max(); aa = np.abs(mix); o = aa > .7; mix[o] = np.sign(mix[o]) * (.7 + .2 * np.tanh((aa[o] - .7) / .2))
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("peak before limit %.2f, limited %.2f%%" % (pk, 100 * o.mean())); print("level per second:", " ".join("%d" % rms(np.repeat(mix, 1, 0), s) for s in range(12)))
