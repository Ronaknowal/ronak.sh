"""Two traps: a belief that is never tested, and averages that lean low.

python traps.py            about 20 seconds; writes results/traps.json
"""
import json
import numpy as np
from bandits import Q_TRUE, ROUTES, epsilon_greedy, interval, play, reward_tables, thompson

out = {}
RUNS, PULLS = 1000, 2000
q = np.tile(Q_TRUE, (RUNS, 1))
tables = reward_tables(q, PULLS, np.random.default_rng(9500))
print(f"1. Thompson sampling with different first beliefs, {RUNS} runs of {PULLS:,} pulls")
ones = np.ones(3)
for name, prior in {"Beta(1, 1) for every route": (ones, ones), "Beta(1, 99) for Market": (ones, np.array([1, 1, 99.0])),
                    "Beta(1, 9) for Market": (ones, np.array([1, 1, 9.0]))}.items():
    s = play(thompson, prior, q, tables, np.random.default_rng(9501))
    low, high = interval(s["regret"])
    out[name] = {"regret": s["regret"].mean(), "interval": [low, high], "never": (s["pulls"][:, 2] == 0).mean()}
    print(f"   {name:27} regret {s['regret'].mean():6.1f} ({low:.1f} to {high:.1f}), Market never tried in {out[name]['never']:.1%} of runs")

RUNS, PULLS = 20000, 200
q = np.tile(Q_TRUE, (RUNS, 1))
tables = reward_tables(q, PULLS, np.random.default_rng(9510))
print(f"\n2. Mean of the final averages over {RUNS:,} runs of {PULLS} pulls (true: 0.5, 0.6, 0.7)")
equal = tables[:, :, :PULLS // 3].mean(2).mean(0)
print("   equal shares, fixed beforehand ", "  ".join(f"{n} {v:.3f}" for n, v in zip(ROUTES, equal)))
out["equal shares"] = equal.tolist()
for name, rule, setting in (("greedy", epsilon_greedy, 0.0), ("epsilon 0.1", epsilon_greedy, 0.1), ("Thompson", thompson, (1, 1))):
    s = play(rule, setting, q, tables, np.random.default_rng(9511))
    tried = s["pulls"] > 0
    mean = [(s["on_time"][tried[:, a], a] / s["pulls"][tried[:, a], a]).mean() for a in range(3)]
    out[name] = mean
    print(f"   {name:31}", "  ".join(f"{n} {v:.3f}" for n, v in zip(ROUTES, mean)))
json.dump(out, open("results/traps.json", "w"), indent=1, default=float)
