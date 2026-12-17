"""Score models by the average log density they give to times they never saw."""
import json
import math

import numpy as np

from commute_common import (HERE, TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS, fit_mixture_em,
                            kde_logpdf, load_commutes, mixture_logpdf, normal_logpdf)

data = load_commutes()
train, held = np.array(data["train"]), np.array(data["held_out"])

# One normal fitted by maximum likelihood: the sample mean and the n-denominator sd.
mu, sd = train.mean(), train.std()
# Three routes fitted by EM, started from rough guesses.
w3, m3, s3 = fit_mixture_em(train, means=[15, 35, 55], sds=[5, 5, 5], weights=[1 / 3] * 3)

models = {
    "one normal": lambda x: normal_logpdf(x, mu, sd),
    "three-route mixture": lambda x: mixture_logpdf(x, w3, m3, s3),
    "true distribution": lambda x: mixture_logpdf(x, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS),
}

print(f"one normal: mean {mu:.2f} min, sd {sd:.2f} min")
print("three-route mixture:", ", ".join(
    f"w {w:.3f} mean {m:.2f} sd {s:.2f}" for w, m, s in zip(w3, m3, s3)))

x0 = held[0]
print(f"\nfirst held-out time: {x0} min")
for name, logp in list(models.items())[:2]:
    lp = float(np.ravel(logp(x0))[0])
    print(f"  {name:20s} p = {math.exp(lp):.4f} per minute, log p = {lp:.3f}")

print("\naverage log-likelihood per time (nats; higher is better)")
print(f"  {'model':22s} {'training':>9s} {'held-out':>9s} {'held-out bits':>14s}")
for name, logp in models.items():
    tr, ho = np.mean(logp(train)), np.mean(logp(held))
    print(f"  {name:22s} {tr:9.3f} {ho:9.3f} {ho / math.log(2):14.3f}")

print("\nkernel density with one normal bump per training time")
print(f"  {'bandwidth':>9s} {'training':>9s} {'held-out':>9s}")
curve = []
for h in (8, 5, 3, 2, 1.5, 1, 0.5, 0.2, 0.1, 0.05):
    tr, ho = np.mean(kde_logpdf(train, train, h)), np.mean(kde_logpdf(held, train, h))
    curve.append({"bandwidth": h, "train": round(float(tr), 4), "held_out": round(float(ho), 4)})
    print(f"  {h:9.2f} {tr:9.3f} {ho:9.3f}")
worst = min(held, key=lambda x: float(kde_logpdf(x, train, 0.05)[0]))
print(f"  at bandwidth 0.05 the held-out time {worst} min gets log p = "
      f"{float(kde_logpdf(worst, train, 0.05)[0]):.1f}")

with open(HERE / "likelihood.json", "w", encoding="utf-8") as f:
    json.dump({"one_normal": [round(mu, 4), round(sd, 4)],
               "mixture": {"weights": np.round(w3, 4).tolist(), "means": np.round(m3, 4).tolist(),
                           "sds": np.round(s3, 4).tolist()},
               "kde_curve": curve}, f, indent=1)
