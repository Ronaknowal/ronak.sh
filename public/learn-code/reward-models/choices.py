"""Does the rise and fall hang on our choices? Vary the reference's even share and the pull of the fit.

python choices.py EVEN_SHARE PULL   writes results/choices-EVEN-PULL.json
"""
import json
import sys

import numpy as np

from phone import R, ask, features, fit, log_chances, next_word_table, rounded, tilt

if __name__ == "__main__":
    even, pull = float(sys.argv[1]), float(sys.argv[2])
    log_ref = log_chances(next_word_table(even))
    ref = np.exp(log_ref) / np.exp(log_ref).sum()
    leashes, out = np.geomspace(5, 0.01, 57), {}
    for kind in ("words", "words+repeats", "hears more"):
        X, rows = features(kind), []
        for seed in range(11000, 11030):
            score = X @ fit(X, *ask(np.random.default_rng(seed), ref, 1000), pull)
            top = score > score.max() - 1e-9
            rows.append([float(ref @ R), *(float(tilt(score, t, log_ref)[0] @ R) for t in leashes), float(ref[top] @ R[top] / ref[top].sum())])
        out[kind] = rows                                        # runs x (reference, 57 leashes, no leash)
    with open(f"results/choices-{even}-{pull}.json", "w") as f:
        json.dump(rounded(out), f)
    print(even, pull, "done")
