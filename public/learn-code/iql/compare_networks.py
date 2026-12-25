"""Do the two losses find the table's answer? iql.py on fresh notebooks of 1,000 barrels, seeds 1000 to 1019.

python compare_networks.py 1000 1004    seeds 1000 to 1003; saves results/networks-1000.json
python compare_networks.py report       the summary, from the saved results
"""
import json
import sys
from pathlib import Path

import numpy as np
from arms import counts, likeliest
from barrel import make_notebook
from iql import IQL, read_out, train
from compare import joined
from table_iql import two_fits, weighted_clone
from tables import bootstrap, exact_interval

HERE = Path(__file__).parent / "results"


def report():
    rows = [row for file in sorted(HERE.glob("networks-*.json")) for row in json.loads(file.read_text(encoding="utf-8"))]
    for tau_V in (0.5, 0.9, 0.99):
        some = [row for row in rows if row["tau_V"] == tau_V]
        n = len(some)
        print(f"tau_V {tau_V}, {n} notebooks of 1,000 barrels")
        for name, v, choice in (("table", "V0_table", "choice_table"), ("networks, trained", "V0", "choice"), ("networks, untrained", "V0_untrained", "choice_untrained")):
            gap = np.array([row[v] - row["V0_table"] for row in some])
            k = int(joined([row[choice] for row in some]).sum())
            low, high = exact_interval(k, n)
            a, b = bootstrap(gap)
            line = f"  {name:20} joined {k:2} of {n} ({low:.0f}% to {high:.0f}%)   mean V(0) {np.mean([row[v] for row in some]):5.2f}"
            if name != "table":
                line += f"   minus the table {gap.mean():+.2f} ({a:+.2f} to {b:+.2f}), largest distance {np.abs(gap).max():.2f}"
            print(line)


if __name__ == "__main__":
    if sys.argv[1] == "report":
        report()
        sys.exit()
    rows, (first, last) = [], map(int, sys.argv[1:3])
    for seed in range(first, last):
        book = make_notebook(1000, seed)
        N, r, T = counts(book)
        beta = N / N.sum(1, keepdims=True)
        for tau_V in (0.5, 0.9, 0.99):
            Q, V = two_fits(beta, r, T, tau_V)
            v0, untrained = read_out(IQL(seed, tau_V), N)
            v, choice = read_out(train(book, seed, tau_V), N)
            table = likeliest(weighted_clone(Q, V, beta, 3.0), N)
            rows.append({"seed": seed, "tau_V": tau_V, "V0": round(v, 4), "V0_table": round(float(V[0]), 4), "V0_untrained": round(v0, 4),
                         "choice": choice.tolist(), "choice_table": table.tolist(), "choice_untrained": untrained.tolist()})
            print(rows[-1], flush=True)
    (HERE / f"networks-{first}.json").write_text(json.dumps(rows, separators=(",", ":")), encoding="utf-8")
