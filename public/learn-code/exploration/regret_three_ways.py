"""The cost of not knowing, counted in three ways, on the three routes.

python regret_three_ways.py            about half a minute; writes results/regret.json
"""
import json
import numpy as np
from math import log, pi
from bandits import Q_TRUE, ROUTES, epsilon_greedy, interval, play, reward_tables, thompson, ucb

RUNS, PULLS, MARKS = 1000, 5000, [10, 30, 100, 300, 1000, 2000, 3000, 4000, 5000]
q = np.tile(Q_TRUE, (RUNS, 1))
tables = reward_tables(q, PULLS, np.random.default_rng(9400))
gap = Q_TRUE.max() - Q_TRUE

rules = {"greedy": (epsilon_greedy, 0.0), "epsilon 0.1": (epsilon_greedy, 0.1), "UCB1": (ucb, 2 ** 0.5), "Thompson": (thompson, (1, 1))}
out = {}
print(f"{RUNS} runs of {PULLS:,} pulls\n")
print("rule          Reg_t mean  median  spread | realised mean  spread  below 0 | Market in under half the pulls")
for name, (rule, setting) in rules.items():
    s = play(rule, setting, q, tables, np.random.default_rng(9401), MARKS)
    assert np.allclose(s["regret"], s["pulls"] @ gap)          # the sum of gap(a) times N_t(a)
    stuck = s["pulls"][:, 2] < PULLS / 2
    print(f"{name:12}  {s['regret'].mean():8.1f} {np.median(s['regret']):8.1f} {s['regret'].std():7.1f} |"
          f" {s['realised'].mean():11.1f} {s['realised'].std():9.1f} {(s['realised'] < 0).mean():8.1%} | {stuck.mean():.1%}")
    out[name] = {"mean": s["regret"].mean(), "median": float(np.median(s["regret"])), "sd": s["regret"].std(),
                 "realised": s["realised"].mean(), "realised_sd": s["realised"].std(), "below_zero": (s["realised"] < 0).mean(),
                 "stuck": stuck.mean(), "interval": interval(s["regret"]).tolist(), "curve": {m: v.mean() for m, v in s["marks"].items()},
                 "once": (s["pulls"][:, 2] == 1).mean(), "pulls": s["pulls"].mean(0).tolist()}

print("\ngreedy: Market was tried exactly once in", f"{out['greedy']['once']:.1%}", "of the runs")
print("mean pulls under epsilon 0.1:", ", ".join(f"{n} {p:.0f}" for n, p in zip(ROUTES, out["epsilon 0.1"]["pulls"])))
bound = 8 * log(PULLS) * sum(1 / g for g in gap if g > 1e-9) + (1 + pi ** 2 / 3) * gap.sum()
kl = lambda p, r: p * log(p / r) + (1 - p) * log((1 - p) / (1 - r))
lowest = sum(g / kl(p, Q_TRUE.max()) for g, p in zip(gap, Q_TRUE) if g > 1e-9)
print(f"UCB1's proved bound at t = {PULLS:,}: {bound:.0f}.  Always the worst route: {gap.max() * PULLS:.0f}")
print(f"constant of the lower limit: {lowest:.2f}, times ln t = {lowest * log(PULLS):.1f}")
json.dump({**out, "bound": bound, "lowest": lowest}, open("results/regret.json", "w"), indent=1, default=float)
