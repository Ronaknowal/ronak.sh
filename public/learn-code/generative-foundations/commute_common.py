"""Shared pieces for the commute-time examples.

A generative model of one number x (a commute time in minutes) needs three operations:
evaluate its density p(x), draw new samples from it, and, when it has a hidden variable,
infer that variable from an observation. Everything here uses NumPy arrays and plain
formulas so that each operation can be read line by line.
"""
import json
import math
from pathlib import Path

import numpy as np

HERE = Path(__file__).resolve().parent
ROUTES = ("bike", "bus", "train")

# The distribution that generated the survey. It is known only because the data was
# made for this lesson; with real data you never see this.
TRUE_WEIGHTS = np.array([0.5, 0.3, 0.2])
TRUE_MEANS = np.array([18.0, 34.0, 52.0])
TRUE_SDS = np.array([3.0, 4.0, 5.0])


def load_commutes():
    """Training times, held-out times and the fixed noise used for samples."""
    with open(HERE / "commutes.json", encoding="utf-8") as f:
        return json.load(f)


def normal_logpdf(x, mean, sd):
    """log of the normal density, in log(per minute) when x is in minutes."""
    z = (np.asarray(x, dtype=float) - mean) / sd
    return -0.5 * z * z - np.log(sd) - 0.5 * math.log(2 * math.pi)


def logsumexp(a, axis=-1):
    """log(sum(exp(a))) without overflow or underflow."""
    m = np.max(a, axis=axis, keepdims=True)
    m = np.where(np.isfinite(m), m, 0.0)
    return np.squeeze(m, axis=axis) + np.log(np.sum(np.exp(a - m), axis=axis))


def mixture_logpdf(x, weights, means, sds):
    """log p(x) = log sum_k w_k N(x; mu_k, sd_k), one value per x."""
    x = np.atleast_1d(np.asarray(x, dtype=float))[:, None]
    with np.errstate(divide="ignore"):
        log_w = np.log(np.asarray(weights, dtype=float))
    return logsumexp(log_w + normal_logpdf(x, means, sds), axis=1)


def route_posterior(x, weights, means, sds):
    """p(z = k | x) for each route k: Bayes' rule applied to the mixture."""
    x = np.atleast_1d(np.asarray(x, dtype=float))[:, None]
    with np.errstate(divide="ignore"):
        joint = np.log(np.asarray(weights, dtype=float)) + normal_logpdf(x, means, sds)
    return np.exp(joint - logsumexp(joint, axis=1)[:, None])


def sample_mixture(u, eps, weights, means, sds):
    """Ancestral sampling: u picks the route, eps sets the minutes within it."""
    edges = np.cumsum(weights)[:-1]
    z = np.searchsorted(edges, np.asarray(u), side="right")
    return z, np.asarray(means)[z] + np.asarray(sds)[z] * np.asarray(eps)


def kde_logpdf(x, centres, bandwidth):
    """Kernel density: an equal-weight mixture with one narrow normal per training point."""
    centres = np.asarray(centres, dtype=float)
    n = len(centres)
    x = np.atleast_1d(np.asarray(x, dtype=float))[:, None]
    return logsumexp(normal_logpdf(x, centres, bandwidth), axis=1) - math.log(n)


def fit_mixture_em(x, means, sds, weights, steps=200):
    """Expectation-maximisation for a 1-D normal mixture (the Gaussian Mixture lesson's
    algorithm): alternate route posteriors and weighted averages."""
    x = np.asarray(x, dtype=float)
    w, m, s = (np.array(v, dtype=float) for v in (weights, means, sds))
    for _ in range(steps):
        r = route_posterior(x, w, m, s)                  # (n, K) responsibilities
        nk = r.sum(axis=0)
        w = nk / len(x)
        m = (r * x[:, None]).sum(axis=0) / nk
        s = np.sqrt((r * (x[:, None] - m) ** 2).sum(axis=0) / nk)
    return w, m, s


def kth_neighbour_radius(points, k=3):
    """Distance from each point to its k-th nearest other point in the same set."""
    p = np.asarray(points, dtype=float)
    d = np.abs(p[:, None] - p[None, :])
    return np.sort(d, axis=1)[:, k]                      # column 0 is the point itself


def fidelity_coverage(real, generated, k=3):
    """Improved precision and recall (Kynkaanniemi et al., 2019) in one dimension.
    fidelity: share of generated samples inside some real point's k-NN ball.
    coverage: share of real points inside some generated sample's k-NN ball."""
    real, generated = np.asarray(real, float), np.asarray(generated, float)
    r_real, r_gen = kth_neighbour_radius(real, k), kth_neighbour_radius(generated, k)
    inside_real = (np.abs(generated[:, None] - real[None, :]) <= r_real[None, :]).any(axis=1)
    inside_gen = (np.abs(real[:, None] - generated[None, :]) <= r_gen[None, :]).any(axis=1)
    return inside_real.mean(), inside_gen.mean()
