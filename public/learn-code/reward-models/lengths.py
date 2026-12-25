"""What does a separate number for each length do? The scorers of leash.py with length numbers taken out or put in.

python lengths.py COMPARISONS FIRST_SEED RUNS   writes results/lengths-COMPARISONS-FIRST.json
The comparisons are the same as in leash.py, seed by seed. python lengths.py report   prints the table.
"""
import json
import sys

import numpy as np

from leash import FINE, no_leash
from phone import CLERKS_REWARD, COUNT, LENGTH, LIMIT, R, REF, REPEATS, as_gain, ask, bootstrap, features, fit, rounded, tilt

PRESENT = np.hstack([(COUNT > 0) * 1.0, REPEATS])
WORDS_AND_REPEATS = features("words+repeats")
ONE, EACH = LENGTH[:, None], np.eye(LIMIT + 1)[LENGTH.astype(int)]
SCORERS = {
    "present, repeated": PRESENT,
    "present, repeated + one number for length": np.hstack([PRESENT, ONE]),
    "present, repeated + a number for each length": np.hstack([PRESENT, EACH]),          # the third scorer of the lesson
    "words and repeats": WORDS_AND_REPEATS,
    "words and repeats + one number for length": np.hstack([WORDS_AND_REPEATS, ONE]),
    "words and repeats + a number for each length": np.hstack([WORDS_AND_REPEATS, EACH]),
}


def one(comparisons, seed):
    asked, out = ask(np.random.default_rng(seed), REF, comparisons), {}
    for name, X in SCORERS.items():
        score = as_gain(X @ fit(X, *asked))
        out[name] = [tilt(score, t)[0] @ R - CLERKS_REWARD for t in FINE] + [no_leash(score) @ R - CLERKS_REWARD]
    return out                                                  # received at the 113 leashes, then without a leash


def report():
    for n in (1000, 10000):
        runs = [r for first in (8000, 8025, 8050, 8075) for r in json.load(open(f"results/lengths-{n}-{first}.json"))]
        print(f"{n:,} comparisons, {len(runs)} scorers of each kind")
        best = {}
        for name in SCORERS:
            r = np.array([run[name] for run in runs])
            best[name] = peak = r[:, :-1].max(1)
            near = FINE[(r[:, :-1] >= peak[:, None] - 0.01).argmax(1)]
            falls = ((peak > 0.2) & (r[:, -1] < peak - 0.2)).sum()
            print(f"  {name:46} best {peak.mean():.2f}, near it from leash {np.median(near):.2f}, without a leash {r[:, -1].mean():.2f}, falls {falls}")
        for base in ("present, repeated", "words and repeats"):
            for more in (" + one number for length", " + a number for each length"):
                d = best[base + more] - best[base]
                print(f"  change of the best, {base + more:46} {d.mean():.3f} ({bootstrap(d)[0]:.3f} to {bootstrap(d)[1]:.3f})")


if __name__ == "__main__":
    if sys.argv[1] == "report":
        report()
    else:
        comparisons, first, runs = map(int, sys.argv[1:4])
        with open(f"results/lengths-{comparisons}-{first}.json", "w") as f:
            json.dump(rounded([one(comparisons, first + k) for k in range(runs)]), f)
        print(comparisons, first, "done")
