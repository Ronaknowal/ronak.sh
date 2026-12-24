"""The means of lengths.py, split by kind of sound. Written after its scores had been seen; it changes none of them."""
import csv
from collections import defaultdict

import numpy as np

from scoring import interval, load

test, miss = load("test"), defaultdict(list)
with open("lengths.csv") as f:
    for r in csv.DictReader(f):
        kind = test[int(r["clip"])][2][int(r["sound"])][2] in (7, 8)          # t or k?
        runs = [float(r[k]) for k in ("miss_ms_run_1", "run_2", "run_3") if r[k]]
        miss[int(r["quiet_before"]), kind, r["way"]].append((int(r["voice"]), np.mean(runs), *runs))

print("distance from the true start of a sound, ms; for a network, the mean of its three runs")
for quiet in (0, 1):
    for kind in (False, True):
        ways = {way: np.array(x) for (q, k, way), x in miss.items() if (q, k) == (quiet, kind)}
        n = len(next(iter(ways.values())))
        print(f"\n{'t and k' if kind else 'the other seven'}, {'a quiet' if quiet else 'no quiet'} before them, {n} starts\n{'':32s}mean, 95% over voices   middle   within 20 ms   mean of each run")
        for way, x in ways.items():
            v, gap = x[:, 0].astype(int), x[:, 1]
            total, number = np.bincount(v, gap, 40), np.bincount(v, minlength=40)
            low, high = interval(lambda p: total[p].sum(1) / number[p].sum(1), 40)
            runs = "" if x.shape[1] == 3 else " ".join(f"{m:.1f}" for m in x[:, 2:].mean(0))
            print(f"{way:30s}{gap.mean():6.1f} ({low:.1f}-{high:.1f}){'':6s}{np.median(gap):6.1f}   {100 * (gap <= 20).mean():6.0f} %       {runs}".rstrip())

print("\nmiddle of all starts with no quiet before them")
for way in ways:
    print(f"{way:30s}{np.median([x[1] for k in (False, True) for x in miss[0, k, way]]):6.1f}")
