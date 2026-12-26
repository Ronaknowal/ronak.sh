"""python summarise.py [folder ...]: counts of runs that solve a task, with 95% Wilson intervals. Default: runs/settings and runs/final."""
import json
import os
import sys
from math import comb, sqrt

HERE = os.path.dirname(os.path.abspath(__file__))
SOLVED, CARRIES = 198, 190                 # nights entirely right, out of 200


def wilson(k, n, z=1.959964):
    p, d = k / n, 1 + z * z / n
    centre, half = (p + z * z / 2 / n) / d, z * sqrt(p * (1 - p) / n + z * z / 4 / n / n) / d
    return max(0.0, centre - half), min(1.0, centre + half)


def fisher(a, n, b, m):
    """Two-sided p for a of n against b of m."""
    chance = lambda x: comb(n, x) * comb(m, a + b - x) / comb(n + m, a + b)
    all_x = range(max(0, a + b - m), min(n, a + b) + 1)
    return sum(chance(x) for x in all_x if chance(x) <= chance(a) * (1 + 1e-9))


def load(folder):
    """{(task, machine, rate, steps): [rows sorted by seed]}; a seed that was run twice counts once."""
    groups = {}
    for name in sorted(os.listdir(folder)):
        if name.endswith(".jsonl"):
            for line in open(os.path.join(folder, name), encoding="utf8"):
                r = json.loads(line)
                groups.setdefault((r["task"], r["machine"], r["rate"], r["steps"]), {})[r["seed"]] = r
    return {k: [v[s] for s in sorted(v)] for k, v in sorted(groups.items())}


def counts(rows):
    return {n: sum(r["nights_right"][str(n)] >= (SOLVED if n == 10 else CARRIES) for r in rows) for n in (10, 20, 40)}


def show(k, n):
    low, high = wilson(k, n)
    return f"{k:2d} of {n:2d} [{low:.2f}, {high:.2f}]"


if __name__ == "__main__":
    for folder in sys.argv[1:] or [os.path.join(HERE, "runs", "settings"), os.path.join(HERE, "runs", "final")]:
        print(os.path.basename(folder))
        for (task, machine, rate, steps), rows in load(folder).items():
            c, n = counts(rows), len(rows)
            ticks = sum(r["wrong_ticks"]["10"] for r in rows) / (n * 200 * 60)
            print(f"  {task:12s} {machine:21s} rate {rate:<5} steps {steps} weights {rows[0]['weights']:6d}")
            print(f"      solved at 10: {show(c[10], n)}   carries to 20: {show(c[20], n)}   to 40: {show(c[40], n)}   wrong ticks at 10: {100 * ticks:.2f}%")
            print("      nights right of 200 at 10:", [r["nights_right"]["10"] for r in rows], "at 20:", [r["nights_right"]["20"] for r in rows], "at 40:", [r["nights_right"]["40"] for r in rows])
            bad = [(r["seed"], r["steps_without_finite_slope"]) for r in rows if r["steps_without_finite_slope"]]
            if bad:
                print("      steps without a finite slope (seed, steps):", bad)
