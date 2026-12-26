"""Draw many kennels and let each of them sign a promise.

python kennels.py promises <dogs> <kennels> <seed>   three ways to promise, on the same kennels; saves runs/
python kennels.py report                             reads runs/ and prints the tables
python kennels.py votes                              one vote for each dog against one vote for each walk
"""
import glob
import json
import sys
from math import log

import numpy as np
from scipy.stats import binom

from bounds import DELTA, exact_limit, hidden_example, largest_error, named_beforehand, new_task, wilson
from dogs import FAMILY, LEARNERS, TRUE_ERROR, exact_table

NO_ADAPTING = np.array([trust == 0 for _, _, trust in LEARNERS])


def promises(dogs, kennels, seed):
    t = exact_table()
    rng, G = np.random.default_rng(seed), len(LEARNERS)
    cumulative = np.cumsum(t["chance"] / np.maximum(t["chance"].sum(0), 1e-300), axis=0)
    rows, any_broken = [], 0
    for _ in range(kennels):
        limits, u, book = rng.choice(7, dogs, p=FAMILY), rng.random(dogs), np.empty(dogs, int)
        for limit in np.unique(limits):
            here = limits == limit
            book[here] = np.minimum(np.searchsorted(cumulative[:, limit], u[here]), len(cumulative) - 1)
        same = t["same"][book]
        _, _, root, sharp = new_task(t["seen"][:, same].mean(1), t["paid"][:, same].mean(1), dogs, 8, G)
        missed = t["missed"][:, book].mean(1)
        a, b, c = root.argmin(), sharp.argmin(), missed.argmin()          # each way picks its own learner
        half = dogs // 2                                                  # fourth way: pick on one half, count on the other
        d = t["missed"][:, book[:half]].mean(1).argmin()
        split = hidden_example(t["missed"][d, book[half:]].mean(), dogs - half)
        rows.append([root[a], t["truth"][a], NO_ADAPTING[a], sharp[b], t["truth"][b], NO_ADAPTING[b],
                     hidden_example(missed[c], dogs, G), t["truth_one_fewer"][c], NO_ADAPTING[c], split, t["truth_one_fewer"][d], NO_ADAPTING[d]])
        any_broken += bool((root < t["truth"]).any() or (sharp < t["truth"]).any())
    name = f"runs/promises-dogs{dogs}-kennels{kennels}-seed{seed}-walks8-list{G}-delta{DELTA}.json"
    with open(name, "w", newline="\n") as f:
        json.dump(dict(dogs=dogs, kennels=kennels, any_broken=any_broken, rows=np.round(np.array(rows, float), 5).tolist()), f)
    print("saved", name)


def report():
    ways = ("bound, square root", "bound, sharper", "one walk hidden", "half of the dogs")
    runs = sorted((json.load(open(f)) for f in glob.glob("runs/promises-*.json")), key=lambda r: (r["dogs"], r["kennels"]))
    for r in runs:
        x = np.array(r["rows"]).reshape(r["kennels"], 4, 3)
        print(f"\n{r['dogs']} dogs, {r['kennels']:,} kennels: median promise, median truth, share that does not adapt, broken promises")
        for j, way in enumerate(ways):
            print(f"  {way:20s} {np.median(x[:, j, 0]):.3f}   {np.median(x[:, j, 1]):.3f}   {x[:, j, 2].mean():.2f}   {int((x[:, j, 0] < x[:, j, 1]).sum())}")
        print(f"  hidden walk lower than the sharper bound in {(x[:, 2, 0] < x[:, 1, 0]).mean():.1%} of the kennels; "
              f"a bound of any of the {len(LEARNERS)} learners broken in {r['any_broken']}; none in {r['kennels']:,} means below {1 - DELTA ** (1 / r['kennels']):.3%}")


def votes():
    """The learner is fixed: limit 3 for every dog. So the true error is known exactly."""
    truth = float(TRUE_ERROR[3] @ FAMILY)
    print(f"true error {truth:.4f}\none hidden walk for each dog, exact chance of a broken promise")
    for dogs in (20, 100, 1000):
        wrong = np.arange(dogs + 1)
        chance = binom.pmf(wrong, dogs, truth)
        limits = dict(exact=exact_limit(wrong, dogs), sharper=largest_error(wrong / dogs, log(1 / DELTA) / dogs),
                      root=np.array([named_beforehand(w / dogs, dogs)[0] for w in wrong]))
        print(f"  {dogs:5d} dogs  " + "   ".join(f"{k} {chance[v < truth].sum():.2%}" for k, v in limits.items()))
    rng = np.random.default_rng(9200)
    print("every walk counted as an independent vote, 40,000 kennels")
    for dogs, walks in ((100, 8), (100, 50), (1000, 50)):
        kinds = rng.multinomial(dogs, FAMILY, 40_000)                       # how many dogs of each limit
        wrong = sum(rng.binomial(kinds[:, limit] * walks, TRUE_ERROR[3, limit]) for limit in range(7))
        broken = int((exact_limit(wrong, dogs * walks) < truth).sum())
        low, high = wilson(broken, 40_000)
        print(f"  {dogs:5d} dogs, {walks:2d} walks: broken {broken / 40_000:.1%}, 95% interval {low:.1%} to {high:.1%}")


if __name__ == "__main__":
    if sys.argv[1] == "promises":
        promises(*map(int, sys.argv[2:5]))
    else:
        dict(report=report, votes=votes)[sys.argv[1]]()
