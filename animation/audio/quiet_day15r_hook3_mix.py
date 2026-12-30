"""Day 15 REMAKE, hook v3 only (8.73 s). Ainsi plays dull and quiet at home, stops when Dad's hands stop, opens on the cut to war (on a beat; the drop then lands on the tank later).
Usage: python -I audio/quiet_day15r_hook3_mix.py <out.wav>"""
import sys, glob
END = 8.73; CUT = [0, 1.05, 2.2, 4.0, 4.85, 5.55, 6.2, 7.5]; IMPACT = .12 + (2 * ((12 - 44) + 262) / 1750) ** .5; WAR = 7.5; STOP = 4.3
exec(open("audio/quiet_day13_mix_v3.py", encoding="utf8").read().split("# ---------------- 1 opening")[0].replace("O = np.concatenate([[0], np.cumsum(FR)]) / 30", "O = np.array([0, 1, 2, 3, 4, 5, 6, END])"))
# ---- the box, the helmet
bed("rain_light", 0, WAR, .07, fi=.02, fo=.05, fc=1500)
clip("cloth", .0, .25, .4, p=-.3); one("paper", .05, .3, d=.25, p=-.4, rate=.8)
one("tool_clank", IMPACT, .85, d=.5, p=-.25, rate=.75); one("box_drop", IMPACT, 1.0, d=.45, p=-.25, rate=.8); one("tool_clank", IMPACT + .21, .4, d=.3, p=-.2, rate=.85); one("tool_clank", IMPACT + .33, .2, d=.25, p=-.2, rate=.9); big(IMPACT)
one("footsteps_indoor", .42, .3, d=.16, rate=1.4); one("footsteps_indoor", 1.22, .3, d=.16, rate=1.4); clip("cloth", 1.3, .35, .35); one("tool_clank", 1.6, .16, d=.2, rate=1.1); clip("cloth", 1.62, .35, .35)
# ---- across the room: Dad's cloth, then nothing
for i, t in enumerate((2.35, 2.95, 3.5, 4.02)): clip("cloth", t, .4, .32, p=.45 if t < 4 else 0, rate=.9 + .05 * (i % 2))
one("exhale_soft", 4.5, .35, d=.6); clip("cloth", 4.95, .45, .3, rate=.8); clip("cloth", 5.6, .4, .25, rate=1.2); one("exhale_soft", 6.85, .45, d=.6, rate=.9)
clip("heartbeat", 4.9, 2.55, .75, fo=.1); clip("swell_reverse", WAR - 1.1, 1.1, .75, off=max(0, len(snd("swell_reverse")) / SR - 1.1), fo=.02)
# ---- war
one("boom_soft", WAR, 1.0, d=1.2); bed("war_field", WAR, END, .34, fi=.02, fo=.02, off=20); one("cloth", WAR + .29, 1.0, d=.25, p=.1); one("dough_thud", WAR + .3, .8, d=.25, fc=1300)
n = int(.62 * SR); ts = np.arange(n) / SR; ph = 2 * np.pi * np.cumsum(1900 - 1500 * (ts / .62) ** 1.6) / SR; put(np.stack([np.sin(ph)] * 2, 1) * env(n, [(0, 0), (.45, .10), (.61, .2), (.62, 0)]), WAR + .5, 1, .2)      # the shell coming in
blast(WAR + 1.12, "blast_large", 1.0, 0, sub=.6, d=.2)
# ---- song
song = [p for p in glob.glob(LIB + "music/*") if "AINSI" in p][0]; W0 = 34.43 - 17 * 60 / 111.75; M = np.zeros((N, 2))
y = low(read_any(song, W0 - WAR, WAR), 750); y = y[:int(WAR * SR)]; M[:len(y)] += y * env(len(y), [(0, .44), (2.3, .44), (2.7, .34), (STOP - .05, .34), (STOP + .5, .08), (WAR - .05, .06), (WAR, 0)])
y = read_any(song, W0, END - WAR); y = y[:N - int(WAR * SR)]; M[int(WAR * SR):int(WAR * SR) + len(y)] += y * env(len(y), [(0, .66), (1.05, .66), (1.12, .3), (END - WAR, .2)])
mix = (M * .95 + FX * .8) * .74; rms = lambda x, t, d=.09: 20 * np.log10(np.sqrt((x[int(t * SR):int((t + d) * SR)] ** 2).mean()) + 1e-6)
print("effect over music, dB:", {k: round(float(rms(FX * .8, t) - rms(M * .95, t)), 1) for k, t in dict(helmet=IMPACT, clap=WAR + .3, blast=WAR + 1.12).items()})
pk = np.abs(mix).max(); aa = np.abs(mix); o = aa > .7; mix[o] = np.sign(mix[o]) * (.7 + .2 * np.tanh((aa[o] - .7) / .2)); k = int(.01 * SR); mix[-k:] *= np.linspace(1, 0, k)[:, None]
with wave.open(sys.argv[1], "wb") as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print("peak before limit %.2f, limited %.2f%%" % (pk, 100 * o.mean())); print("level per half second:", " ".join("%d" % rms(mix, s / 2, .45) for s in range(17)))
