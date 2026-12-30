"""Day 15 REMAKE, hook v4 (7.65 s) + the first rubble shots P1-P3 from the approved-timing film mix v2. Ainsi plays dull and quiet at home, stops when Dad's hands stop, opens on the cut to war (on a beat; the drop then lands on the tank later).
Usage: python -I audio/quiet_day15r_hook3_mix.py <out.wav>"""
import sys, glob
END = 7.65; CUT = [0, 1.05, 2.3, 4.25, 5.15, 5.8, 6.8]; IMPACT = .12 + (2 * ((12 - 44) + 262) / 1750) ** .5; WAR = 7.65; STOP = 4.45
exec(open("audio/quiet_day13_mix_v3.py", encoding="utf8").read().split("# ---------------- 1 opening")[0].replace("O = np.concatenate([[0], np.cumsum(FR)]) / 30", "O = np.array([0, 1, 2, 3, 4, 5, 6, END])"))
# ---- the box, the helmet
bed("rain_light", 0, WAR, .07, fi=.02, fo=.05, fc=1500)
clip("cloth", .0, .25, .4, p=-.3); one("paper", .05, .3, d=.25, p=-.4, rate=.8)
one("tool_clank", IMPACT, .85, d=.5, p=-.25, rate=.75); one("box_drop", IMPACT, 1.0, d=.45, p=-.25, rate=.8); one("tool_clank", IMPACT + .21, .4, d=.3, p=-.2, rate=.85); one("tool_clank", IMPACT + .33, .2, d=.25, p=-.2, rate=.9); big(IMPACT)
one("footsteps_indoor", .42, .45, d=.18, p=.1, rate=1.3)                              # he lands from the jump back
clip("cloth", 1.1, .3, .4); one("tool_clank", 1.49, .3, d=.2, rate=1.1); one("dough_thud", 1.6, .4, d=.2, fc=1500); one("tool_clank", 1.6, .3, d=.25, rate=.9); clip("cloth", 1.68, .35, .5); one("footsteps_indoor", 2.0, .4, d=.16, rate=1.3)
for i in range(5): one("footsteps_indoor", 2.3 + .165 * (i + 1), .5 - .06 * (i % 2), d=.16, p=-.4 + .07 * i, rate=1.45); one("tool_clank", 2.3 + .165 * (i + 1), .1, d=.12, p=-.35, rate=1.3)
for t in (3.56, 3.82): one("footsteps_indoor", t, .34, d=.14, p=-.2, rate=1.5)
# ---- Dad: the cloth, then nothing; one held breath; the scar burns with his heart
for i, t in enumerate((2.45, 3.0, 3.55, 4.1)): clip("cloth", t, .4, .3, p=.4, rate=.9 + .05 * (i % 2))
one("exhale_soft", 4.72, .4, d=.4, p=.15); clip("cloth", 5.2, .4, .25, rate=1.2)
for t, k in ((5.3, .5), (5.95, .65), (6.45, .8), (6.94, 1.1), (7.35, 1.35)): one("heartbeat", t, k, d=.35)
n = int(2.7 * SR); ts = np.arange(n) / SR; put(np.stack([np.sin(2 * np.pi * 47 * ts) + .5 * np.sin(2 * np.pi * 50 * ts)] * 2, 1) * env(n, [(0, 0), (1.6, .10), (2.6, .2), (2.7, 0)]), WAR - 2.7)      # a low hum of dread
for t, k in ((6.94, .35), (7.35, .5)): one("fire_roar", t, k, d=.3, fc=2500)
bed("war_field", 6.8, WAR, .3, fi=.8, fo=.02, off=18, fc=1200); clip("swell_reverse", WAR - 1.1, 1.1, .9, off=max(0, len(snd("swell_reverse")) / SR - 1.1), fo=.02)
# ---- song: runs on into the film mix (P1 starts at 26.53 s of the song)
song = [p for p in glob.glob(LIB + "music/*") if "AINSI" in p][0]; W0 = 34.43 - 7.9; M = np.zeros((N, 2))
y = low(read_any(song, W0 - WAR, WAR), 750)[:N]; M[:len(y)] += y * env(len(y), [(0, .44), (2.3, .44), (2.7, .34), (STOP - .05, .34), (STOP + .4, .08), (WAR - .8, .06), (WAR, .16)])
mix = (M * .95 + FX * .8) * .74; rms = lambda x, t, d=.09: 20 * np.log10(np.sqrt((x[int(t * SR):int((t + d) * SR)] ** 2).mean()) + 1e-6)
print("effect over music, dB:", {k: round(float(rms(FX * .8, t) - rms(M * .95, t)), 1) for k, t in dict(helmet=IMPACT, beat1=6.94, beat2=7.35).items()})
pk = np.abs(mix).max(); aa = np.abs(mix); o = aa > .7; mix[o] = np.sign(mix[o]) * (.7 + .2 * np.tanh((aa[o] - .7) / .2)); film = read_any(".cache/d15r/full_mix2.wav", 4.7, 5.5); k = int(.25 * SR); film[-k:] *= np.linspace(1, 0, k)[:, None]; k = int(.004 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None]; mix = np.concatenate([mix, film])
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("peak before limit %.2f, limited %.2f%%" % (pk, 100 * o.mean())); print("level per half second:", " ".join("%d" % rms(mix, s / 2, .45) for s in range(26)))
