"""Held-out likelihood, fidelity and coverage for several models of the commute survey.
Every model turns the same 80 fixed random inputs into its 80 samples."""
import json
import math

import numpy as np

from commute_common import (HERE, TRUE_MEANS, TRUE_SDS, TRUE_WEIGHTS, fidelity_coverage,
                            kde_logpdf, load_commutes, mixture_logpdf, normal_logpdf,
                            sample_mixture)

data = load_commutes()
train, held = np.array(data["train"]), np.array(data["held_out"])
u, eps = np.array(data["noise_u"]), np.array(data["noise_eps"])
with open(HERE / "likelihood.json", encoding="utf-8") as f:
    fitted = json.load(f)


def mixture_model(weights, spread=1.0):
    w, s = np.asarray(weights, float), TRUE_SDS * spread
    return (lambda x: mixture_logpdf(x, w, TRUE_MEANS, s),
            sample_mixture(u, eps, w, TRUE_MEANS, s)[1])


def copy_machine():
    """Samples are training times; the density is a sum of very narrow bumps on them."""
    pick = np.minimum((u * len(train)).astype(int), len(train) - 1)
    return (lambda x: kde_logpdf(x, train, 0.05), train[pick] + 0.05 * eps)


def one_percent_good():
    """1% the commute model, 99% uniform noise between 0 and 120 minutes."""
    def logp(x):
        good = mixture_logpdf(x, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS) + math.log(0.01)
        noise = np.where((x >= 0) & (x <= 120), math.log(0.99 / 120), -np.inf)
        return np.logaddexp(good, noise)
    good_x = sample_mixture(u / 0.01, eps, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS)[1]
    return logp, np.where(u < 0.01, good_x, 120 * ((u - 0.01) / 0.99))


mu, sd = fitted["one_normal"]
m = fitted["mixture"]
models = {
    "commute model (made the data)": mixture_model(TRUE_WEIGHTS),
    "fitted three-route mixture": (lambda x: mixture_logpdf(x, m["weights"], m["means"], m["sds"]),
                                   sample_mixture(u, eps, m["weights"], m["means"], m["sds"])[1]),
    "one normal": (lambda x: normal_logpdf(x, mu, sd), mu + sd * eps),
    "bike route only": mixture_model([1.0, 0.0, 0.0]),
    "routes too narrow (x0.4)": mixture_model(TRUE_WEIGHTS, 0.4),
    "routes too wide (x2.5)": mixture_model(TRUE_WEIGHTS, 2.5),
    "copy machine": copy_machine(),
    "1% model, 99% noise": one_percent_good(),
}

print(f"{'model':31s} {'held-out log-lik':>16s} {'fidelity':>9s} {'coverage':>9s}")
for name, (logp, samples) in models.items():
    ll = np.mean(logp(held))
    fid, cov = fidelity_coverage(held, samples, k=3)
    print(f"{name:31s} {ll:16.3f} {fid:9.3f} {cov:9.3f}")

good = np.mean(mixture_logpdf(held, TRUE_WEIGHTS, TRUE_MEANS, TRUE_SDS))
mixed = np.mean(models["1% model, 99% noise"][0](held))
print(f"\n1% model loses {good - mixed:.3f} nats per time; the bound is log 100 = {math.log(100):.3f}")
print(f"samples from the 1% model that come from the commute model: {int(np.sum(u < 0.01))} of {len(u)}")
