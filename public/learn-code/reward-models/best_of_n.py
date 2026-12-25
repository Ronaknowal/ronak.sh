"""Best of n, exactly, beside the tilt and the capped tilt at the same KL. Scorers: the word counters of leash.py.

python best_of_n.py FIRST_SEED RUNS   writes results/best-FIRST.json
"""
import json
import sys

import numpy as np

from phone import COUNT, R, REF, as_gain, ask, at_kl, best_of, capped_tilt, fit, kl, rounded, tilt

NS = [2, 4, 8, 16, 32, 64]


def one(seed):
    score = as_gain(COUNT @ fit(COUNT, *ask(np.random.default_rng(seed), REF, 1000)))
    rows = []
    for n in NS:
        best = best_of(score, n)
        spent = kl(best)
        plain = tilt(score, at_kl(lambda t: tilt(score, t)[0], spent))[0]
        capped = capped_tilt(score, at_kl(lambda t: capped_tilt(score, t, n), spent), n)
        rows.append([[p @ score, p @ R, kl(p), (p / REF).max()] for p in (best, plain, capped)])
    return rows                                                 # n x (best, tilt, capped) x (promised, received, KL, factor)


if __name__ == "__main__":
    first, runs = int(sys.argv[1]), int(sys.argv[2])
    with open(f"results/best-{first}.json", "w") as f:
        json.dump(rounded([one(first + k) for k in range(runs)]), f)
    print("best of n", first, "done")
