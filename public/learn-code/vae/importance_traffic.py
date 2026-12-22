"""Estimate p(x) for a 60-minute commute two ways: draws of z from the prior, as in the
generative-modelling lesson, and draws from a proposal q(z) placed where the posterior is.

Both average a weight whose mean is exactly p(x):
    prior draws:     w = p(x | z)            with z ~ p(z)
    proposal draws:  w = p(x, z) / q(z)      with z ~ q(z)
"""
import math

import numpy as np

from vae_common import log_joint, log_marginal, logmeanexp, normal_logpdf, A, B, NOISE

X = 60.0
exact = log_marginal(X)
print(f"grid integral: p(60) = {math.exp(exact):.6f} per minute, log p(60) = {exact:.3f}")

# Prior draws: the same random numbers, in the same order, as latent_marginal.py of the
# generative-modelling lesson (seed 11; its x = 30 rows use the first draws).
rng = np.random.default_rng(11)
for k in (1, 10, 100, 1000):
    rng.standard_normal((200, k))
prior_rows = {}
for k in (1, 10, 100, 1000):
    z = rng.standard_normal((200, k))
    prior_rows[k] = normal_logpdf(X, A * np.exp(B * z), NOISE)          # log w = log p(x | z)

# Proposal draws: q(z) = N(2.2, 0.25^2), a guess near the traffic levels that explain 60 minutes.
M, S = 2.2, 0.25
rng = np.random.default_rng(7)
proposal_rows = {}
for k in (1, 10, 100, 1000):
    z = M + S * rng.standard_normal((200, k))
    proposal_rows[k] = log_joint(X, z) - normal_logpdf(z, M, S)        # log w = log p(x,z) - log q(z)

print("\n200 repeats of each estimate; 'mean log' averages log(estimate) over the repeats")
print("draws from   K     mean estimate   relative spread   mean log")
for name, rows in (("prior   ", prior_rows), ("q(z)    ", proposal_rows)):
    for k, logw in rows.items():
        est = np.exp(logw).mean(axis=1)
        mean_log = logmeanexp(logw, axis=1).mean()
        print(f"{name} {k:5d}   {est.mean():.6f}        {est.std() / math.exp(exact):8.3f}       {mean_log:9.3f}")

logw = proposal_rows[1000].ravel()
w = np.exp(logw - logw.max())
print(f"\nq(z) = N({M}, {S}^2): weights of all 200,000 draws, largest / mean = {w.max() / w.mean():.2f}")
print(f"mean of log w over all draws = {logw.mean():.3f}   (a single draw's average log weight)")
