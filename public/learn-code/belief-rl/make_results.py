"""Collect all runs in results.json, print the tables, and save one trained belief for the page.

    python make_results.py [file for the page]
"""
import glob
import json
import math
import sys

from foretell import train

ARMS = ("recurrent", "foretell", "exact", "forgets")
STEPS = [0, 10, 30, 60, 100, 200, 400, 1000, 3000]


def wilson(k, n, z=1.96):
    """95% interval for a share, k of n."""
    p, d = k / n, 1 + z * z / n
    middle, half = (p + z * z / (2 * n)) / d, z * math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / d
    return max(0, middle - half), min(1, middle + half)


def saved(**how):
    """The numbers of one training (seed 100) at a few steps."""
    kept = {}
    W = train([100], watch=lambda k, W: kept.update({k: W[0].round(3).tolist()}) if k in STEPS else None, **how)
    kept[STEPS[-1]] = W[0].round(3).tolist()
    return [kept[k] for k in STEPS]


if __name__ == "__main__":
    runs = {}
    for name in sorted(glob.glob("runs-*.json")):
        row = json.load(open(name))
        runs[f"{row['arm']} {row['push']}"] = row
    print("runs that find the best plan (17.0 of 18), 95% interval; runs with exactly 16.0 (the list); lowest to highest; mean")
    table = {}
    for arm in ARMS:
        for push in (.3, .03):
            m = runs[f"{arm} {push}"]["minutes"]
            best = sum(v > 16.999 for v in m)
            low, high = wilson(best, len(m))
            table[f"{arm} {push}"] = dict(runs=len(m), best=best, low=low, high=high, first=sum(f == 4 for f in runs[f"{arm} {push}"]["first"]),
                                          list=sum(abs(v - 16) < 1e-6 for v in m), mean=sum(m) / len(m), min=min(m), max=max(m))
            print(f"{arm:10s} bonus {push:<5} {best:2d} of {len(m)} ({low:.2f} to {high:.2f})   exactly 16.0: {table[f'{arm} {push}']['list']:2d}   {min(m):.1f} to {max(m):.1f}   mean {sum(m) / len(m):.2f}")
    beliefs = json.load(open("foretell-runs.json"))
    print("\nbeliefs, door 1 before the first walk: runs in the range fixed beforehand")
    for name, row in beliefs.items():
        s = [v[0] for v in row["start"]]
        print(f"{name:18s} within .05 of .4: {sum(abs(v - .4) <= .05 for v in s):2d}   below .35: {sum(v < .35 for v in s):2d}   {min(s):.3f} to {max(s):.3f}")
    print(f"all moments: largest error at most .05 in {sum(v <= .05 for v in beliefs['all moments']['worst'])} of 20 runs")
    json.dump(dict(learners=runs, table=table, beliefs=beliefs), open("results.json", "w"), indent=1)
    if len(sys.argv) > 1:
        page = dict(table=table, start={k: [sum(v[d] for v in row["start"]) / len(row["start"]) for d in range(4)] for k, row in beliefs.items()},
                    after={k: [sum(v[d] for v in row["after_door_1"]) / len(row["after_door_1"]) for d in range(4)] for k, row in beliefs.items()},
                    steps=STEPS, saved={"all": saved(), "late": saved(fewest=2), "week": saved(doors="list", score="week")})
        open(sys.argv[1], "w", newline="\n").write("/* Written by public/learn-code/belief-rl/make_results.py */\nexport default " + json.dumps(page) + ";\n")
