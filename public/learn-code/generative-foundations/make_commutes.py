"""Make the commute survey used throughout the lesson and save it as commutes.json.

Each person takes one of three routes (bike, bus or train) and the survey records only the
minutes. 80 times are for fitting models and 80 more are held out for scoring them.
The 80 (u, eps) pairs are fixed random inputs that every model turns into its samples.
"""
import json

import numpy as np

from commute_common import HERE, ROUTES, TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS, sample_mixture

rng = np.random.default_rng(2026)


def survey(n):
    u, eps = rng.random(n), rng.standard_normal(n)
    route, minutes = sample_mixture(u, eps, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS)
    return route, np.round(minutes, 1)


train_route, train = survey(80)
held_route, held_out = survey(80)
noise_u = np.round(rng.random(80), 4)
noise_eps = np.round(rng.standard_normal(80), 4)

data = {
    "unit": "minutes",
    "train": train.tolist(),
    "held_out": held_out.tolist(),
    "noise_u": noise_u.tolist(),
    "noise_eps": noise_eps.tolist(),
}
with open(HERE / "commutes.json", "w", encoding="utf-8") as f:
    json.dump(data, f, indent=1)

print("training times:", len(train), " held-out times:", len(held_out))
for name, route, x in (("training", train_route, train), ("held-out", held_route, held_out)):
    counts = [int((route == k).sum()) for k in range(3)]
    print(f"{name:9s} routes (hidden in the file):",
          ", ".join(f"{r} {c}" for r, c in zip(ROUTES, counts)))
    print(f"{name:9s} range {x.min():.1f} to {x.max():.1f} min, mean {x.mean():.2f} min")
print("first five training times:", train[:5].tolist())
