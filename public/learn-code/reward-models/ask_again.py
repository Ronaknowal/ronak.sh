"""Five more rounds of 300 comparisons. Four ways to choose the answers that callers compare.

python ask_again.py KIND LEASH FIRST_SEED RUNS   writes results/again-KIND-LEASH-FIRST.json
"""
import json
import sys

import numpy as np

from phone import R, REF, as_gain, ask, features, fit, rounded, tilt

ARMS = ["clerks", "policy", "even", "half"]
EVEN = np.full(len(R), 1 / len(R))


def source(arm, policy):
    return {"clerks": REF, "policy": policy, "even": EVEN, "half": (policy + REF) / 2}[arm]


def one(kind, tau_ref, seed, rounds=5, each=300):
    X, out = features(kind), []
    for arm in ARMS:
        rng = np.random.default_rng(seed)                       # the first round is the same for all arms
        data, policy, path = ([], [], []), REF, []
        for k in range(rounds + 1):
            q = REF if k == 0 else source(arm, policy)
            for store, new in zip(data, ask(rng, q / q.sum(), each)):
                store.append(new)
            score = as_gain(X @ fit(X, *map(np.concatenate, data)))         # all comparisons so far
            policy = tilt(score, tau_ref)[0]
            path.append([policy @ R, policy @ score])
        out.append(path)
    return out                                                  # arms x rounds x (received, promised)


if __name__ == "__main__":
    kind, tau_ref, first, runs = sys.argv[1], float(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    out = [one(kind, tau_ref, first + k) for k in range(runs)]
    with open(f"results/again-{kind.replace(' ', '_')}-{tau_ref}-{first}.json", "w") as f:
        json.dump(rounded(out), f)
    print(kind, tau_ref, first, "done")
