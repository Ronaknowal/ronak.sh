"""Let the leash out. For every scorer: what it promises, what callers receive, and what could be measured.

python leash.py KIND COMPARISONS FIRST_SEED RUNS   writes results/leash-KIND-COMPARISONS-FIRST.json
"""
import json
import sys

import numpy as np

from phone import R, REF, agreements, as_gain, ask, features, fit, kl, text, rounded, tilt, win_rate

SHOWN = [100, 5, 3, 2, 1.5, 1, 0.7, 0.5, 0.35, 0.25, 0.15, 0.1, 0.07, 0.05, 0.03, 0.02, 0.01]
FINE = np.geomspace(5, 0.01, 113)


def no_leash(score):
    """The limit of a leash of 0: only the scorer's favourite; ties are shared as the reference shares them."""
    top = score > score.max() - 1e-9
    return top * REF / REF[top].sum()


def measure(policy, score):
    order, choices = agreements(policy, score)
    return [policy @ score, policy @ R, kl(policy), win_rate(policy), order, choices]


def one(kind, comparisons, seed):
    X = features(kind)
    rng = np.random.default_rng(seed)
    psi = fit(X, *ask(rng, REF, comparisons))
    score = as_gain(X @ psi)
    policies = [tilt(score, t)[0] for t in SHOWN]
    fine = []
    for t in FINE:
        p = tilt(score, t)[0]
        fine.append([p @ R, agreements(p, score)[1]])
    end = no_leash(score)
    return dict(seed=seed, psi=np.round(psi, 5).tolist(),
                shown=[measure(p, score) for p in policies],
                end=[end @ score, end @ R, kl(end), win_rate(end)],           # one answer: no pair left to order
                likeliest={str(t): text(p.argmax()) for t, p in zip(SHOWN, policies)},
                favourite=text(np.where(score > score.max() - 1e-9, REF, 0).argmax()), fine=fine)


if __name__ == "__main__":
    kind, comparisons, first, runs = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
    out = [one(kind, comparisons, first + k) for k in range(runs)]
    with open(f"results/leash-{kind.replace(' ', '_')}-{comparisons}-{first}.json", "w") as f:
        json.dump(rounded(out), f)
    print(kind, comparisons, first, "done")
