"""At which price of a solve does exact policy iteration do the least work? Reads the saved runs."""
import json
from pathlib import Path
import numpy as np

CELLS = [("tank", 0.0005), ("tank", 0.3), ("random", 0.0005), ("random", 0.3)]
GAMMAS, SEEDS, SWEEP = (0.9, 0.99, 0.999, 0.9999), range(101, 111), 12_800

runs = {}
for file in Path(__file__).parent.glob("work-*.json"):
    for run in json.loads(file.read_text()):
        if run["rule"] == "span":
            runs[run["world"], run["leak"], run["gamma"], run["between"], run["seed"]] = run
assert len(runs) == 16 * 4 * 10

price = {w: np.median([run["solve_work"] / run["solves"] for key, run in runs.items()
                       if key[0] == w and key[3] is None]) for w in ("tank", "random")}
for w, x in price.items():
    print(f"one solve, {w} worlds: {x / 1e6:.4f} million multiply-adds, the work of {x / SWEEP:,.1f} sweeps")

# solves * price + rounds < sweeps, so the two methods tie at price = (sweeps - rounds) / solves.
print("\nprice, in sweeps per solve, below which exact policy iteration beats value iteration (median)")
print("gamma   " + "".join(f"{w + ', ' + ('slow' if leak < 0.1 else 'fast'):>14s}" for w, leak in CELLS))
for gamma in GAMMAS:
    row = []
    for w, leak in CELLS:
        pairs = [(runs[w, leak, gamma, 0, s], runs[w, leak, gamma, None, s]) for s in SEEDS]
        row.append(np.median([(v["improvements"] - e["improvements"]) / e["solves"] for v, e in pairs]))
    print(f"{gamma:<8}" + "".join(f"{x:14,.1f}" for x in row))

print("\narithmetic, not a run: every world keeps its own rounds and sweeps, only the price changes")
for w in price:
    for name in price:
        wins = []
        for leak in (0.0005, 0.3):
            for gamma in GAMMAS:
                exact = [(runs[w, leak, gamma, None, s], [runs[w, leak, gamma, m, s]["sweep_work"] for m in (0, 5, 20)])
                         for s in SEEDS]
                wins.append(sum(e["sweep_work"] + e["solves"] * price[name] < min(rivals) for e, rivals in exact))
        print(f"{w + ' worlds,':15s} price of a {name + ' solve:':14s} exact does the least work in"
              f" {min(wins)} of 10 seeds" + ("" if min(wins) == max(wins) else f" to {max(wins)}") + ", at every gamma")
