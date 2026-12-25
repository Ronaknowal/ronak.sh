"""Summaries of the saved training runs (runs.json holds every run of archive_q.py and two_networks.py).

IQM = interquartile mean, the mean of the middle half of the runs. All intervals are 95% and cover runs only.
"""
import json
import math
import pathlib

import numpy as np

saved = json.loads(pathlib.Path(__file__).with_name("runs.json").read_text())
rng = np.random.default_rng(1)
DRAWS = 10_000


def mean(x):
    return x.mean(-1)


def iqm(x):
    x = np.sort(x, -1)
    cut = x.shape[-1] // 4
    return x[..., cut:x.shape[-1] - cut].mean(-1)


def resampled(x):
    return x[rng.integers(len(x), size=(DRAWS, len(x)))]


def with_interval(x, summary=iqm):
    low, high = np.percentile(summary(resampled(x)), (2.5, 97.5))
    return f"{summary(x):.2f} [{low:.2f}, {high:.2f}]"


def difference(a, b, summary=iqm):
    low, high = np.percentile(summary(resampled(a)) - summary(resampled(b)), (2.5, 97.5))
    return f"{summary(a) - summary(b):+.2f} [{low:+.2f}, {high:+.2f}]"


def exact_interval(k, n):
    """Clopper-Pearson: every share under which k of n is not too rare (2.5% on each side)."""
    def at_most(k, p):
        return sum(math.comb(n, i) * p ** i * (1 - p) ** (n - i) for i in range(k + 1))

    def root(too_low):
        low, high = 0.0, 1.0
        for _ in range(50):
            middle = (low + high) / 2
            low, high = (middle, high) if too_low(middle) else (low, middle)
        return low
    low = 0.0 if k == 0 else root(lambda p: 1 - at_most(k - 1, p) < 0.025)
    high = 1.0 if k == n else root(lambda p: at_most(k, p) > 0.025)
    return low, high


def count(yes):
    low, high = exact_interval(int(yes.sum()), len(yes))
    return f"{yes.sum():3d} of {len(yes)} ({100 * low:.0f} to {100 * high:.0f}%)"


def archive_line(arm, r):
    checks = np.array(r["checks"])                        # (check, run)
    speed, solved = checks.mean(0), checks[-1] == 1.5
    print(f"{arm:13s} {r['step_size']:<9} {np.mean(r['untrained']):9.2f}   {with_interval(speed)}   {speed.mean():.2f}   {count(solved)}")
    return speed


HEAD = "arm           step size  untrained   speed, IQM         mean   solved at the end"
if __name__ == "__main__":
    print("the night archive: speed = mean of the 10 checks of a run (always large 1.00, best 1.50)")
    print(HEAD)
    speed = {arm: archive_line(arm, r) for arm, r in saved["archive"].items()}
    print("stored with lead-in 2 minus stored, speed")
    print("  IQM ", difference(speed["stored_lead2"], speed["stored"]))
    print("  mean", difference(speed["stored_lead2"], speed["stored"], mean))

    print("\nthe same two arms on 40 fresh runs")
    print(HEAD)
    fresh = {(r["arm"], r["step_size"]): archive_line(r["arm"], r) for r in saved["archive_second"]}
    print("stored with lead-in 2 minus stored, speed, IQM")
    for a, b, name in ((0.003, 0.01, "each at its own step size"), (0.003, 0.003, "both at 0.003"), (0.01, 0.01, "both at 0.01")):
        print(f"  {name:26s}", difference(fresh["stored_lead2", a], fresh["stored", b]))

    print("\none network or two: share of squares where policy 0 picks a best move")
    print("bonus  arm         step size  weights   IQM                 at least 95% right")
    share = {}
    for r in saved["networks"]:
        x = share[r["bonus"], r["arm"]] = np.array(r["best_moves"])
        print(f"{r['bonus']:<6} {r['arm']:11s} {r['step_size']:<9} {r['weights']:8d}   {with_interval(x)}  {count(x >= 0.95)}")
    print("differences of the IQM at bonus 0.3")
    for a, b in (("one_scaled", "two"), ("one_scaled", "one"), ("two", "one")):
        print(f"  {a + ' minus ' + b:21s}", difference(share[0.3, a], share[0.3, b]))
