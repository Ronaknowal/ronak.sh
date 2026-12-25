"""Weights psi for the labs of the page: three scorers, three amounts of comparisons, five groups of callers."""
import json

import numpy as np

from phone import REF, ask, features, fit

if __name__ == "__main__":
    out = {kind: {n: [np.round(fit(features(kind), *ask(np.random.default_rng(seed), REF, n)), 4).tolist() for seed in range(8000, 8005)]
                  for n in (100, 1000, 10000)} for kind in ("words", "words+repeats", "hears more")}
    with open("results/lab-weights.json", "w") as f:
        json.dump(out, f)
    print("written")
