"""Choose settings from the tuning runs, then compare the arms on the fresh runs.

    python summary.py choose     prints the tuning table and the chosen settings
    python summary.py compare    prints the comparison and writes results.json

speed: evaluation return averaged over the eight checks. final: at the last check.
"""
import glob
import json
import os
import sys

import numpy as np

ORDER = ["replay+target", "replay only", "target only", "neither", "small buffer",
         "dqn-15", "double-15", "dueling-15", "prioritised-15", "3-step-15", "noisy-15", "all five-15"]


def load(folder):
    """Your own runs if there is a folder of that name, otherwise the saved ones."""
    records = []
    if os.path.isdir(folder):
        for path in sorted(glob.glob(folder + "/*.json")):
            with open(path) as f:
                records.append(json.load(f))
    else:
        with open(folder + "-runs.json") as f:
            records = json.load(f)
    for r in records:
        r["name"] = "small buffer" if r["changes"].get("buffer_size", 4000) != 4000 else r["arm"]
        r["evaluation"] = np.array(r["evaluation"])
        r["speed"], r["final"] = r["evaluation"].mean(1), r["evaluation"][:, -1]
    return records


def chosen(records):
    best = {}
    for r in records:
        if r["name"] not in best or r["speed"].mean() > best[r["name"]]["speed"].mean():
            best[r["name"]] = r
    return best


def iqm(x):
    """Interquartile mean over the last axis: the mean of the middle half of the runs."""
    x, quarter = np.sort(x, -1), x.shape[-1] // 4
    return x[..., quarter:x.shape[-1] - quarter].mean(-1)


def interval(x, y=None, draws=20_000):
    """95% bootstrap interval over runs, for the IQM of x or for IQM(x) - IQM(y)."""
    rng = np.random.default_rng(0)
    pick = lambda z: iqm(z[rng.integers(len(z), size=(draws, len(z)))])
    values = pick(x) if y is None else pick(x) - pick(y)
    return np.quantile(values, [0.025, 0.975])


if __name__ == "__main__":
    if sys.argv[1:] == ["choose"]:
        records = load("tuning")
        best = chosen(records)
        print("tuning runs: mean speed (six runs each)")
        for name in ORDER:
            print(f"{name}")
            for r in (r for r in records if r["name"] == name):
                settings = "  ".join(f"{k} {v:g}" for k, v in r["changes"].items() if k != "buffer_size")
                print(f"    {settings:36s} {r['speed'].mean():+.2f}" + ("   <- chosen" if r is best[name] else ""))
    else:
        final = {r["name"]: r for r in load("final")}
        output = {}
        for group, reference in ((ORDER[:5], "replay+target"), (ORDER[5:], "dqn-15")):
            for score in ("speed", "final"):
                print(f"\n{score}: middle-half mean [95% interval], difference from {reference}")
                for name in group:
                    x, y = final[name][score], final[reference][score]
                    low, high = interval(x)
                    line = f"  {name:15s} {iqm(x):+.2f} [{low:+.2f}, {high:+.2f}]"
                    if name != reference:
                        a, b = interval(x, y)
                        verdict = "not settled" if a <= 0 <= b else "higher" if a > 0 else "lower"
                        line += f"   {iqm(x) - iqm(y):+.2f} [{a:+.2f}, {b:+.2f}] {verdict}"
                    print(line)
        print("\nfailed runs (final below 0), perfect at the end, largest |Q| of a run: lowest, median, highest; most dead units")
        for name in ORDER:
            r = final[name]
            q = np.array(r["largest_q"])
            print(f"  {name:15s} {(r['final'] < 0).sum():2d} of {len(q)}   {(r['final'] > 0.999).sum():2d}   "
                  f"{q.min():5.2f} {np.median(q):5.2f} {q.max():6.2f}   {max(r['dead_units']):2d} of 64")
            low, high = interval(r["speed"])
            output[name] = dict(speed=r["speed"].round(3).tolist(), final=r["final"].round(3).tolist(),
                                largest_q=r["largest_q"], iqm=round(float(iqm(r["speed"])), 3),
                                interval=[round(float(low), 3), round(float(high), 3)], settings=r["changes"])
        print("\nall at step size 0.003: speed; largest |Q| of a run, lowest to highest, middle-half mean [95% interval]")
        output["values"] = {}
        for r in load("values"):
            name = r["arm"] + (f", C = {r['changes']['copy_every']}" if "copy_every" in r["changes"] else "")
            q = np.array(r["largest_q"])
            output["values"][name] = r["largest_q"]
            low, high = interval(q)
            print(f"  {name:22s} {iqm(r['speed']):+.2f}   {q.min():.2f} to {q.max():5.2f}   {iqm(q):.2f} [{low:.2f}, {high:.2f}]")
        with open("results.json", "w") as f:
            json.dump(output, f)
