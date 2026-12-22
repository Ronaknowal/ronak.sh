"""The evidence lower bound for one 60-minute commute, checked two ways.

Jensen:   ELBO = E_q[log w]  <=  log E_q[w] = log p(x),   w = p(x, z) / q(z)
KL gap:   log p(x) = ELBO + KL( q(z) || p(z | x) )
Split:    ELBO = E_q[log p(x | z)] - KL( q(z) || p(z) )
"""
import numpy as np

from vae_common import (A, B, NOISE, gaussian_kl_to_standard, kl_to_posterior, log_joint,
                        log_marginal, normal_logpdf)

X = 60.0
log_px = log_marginal(X)
rng = np.random.default_rng(3)
eps = rng.standard_normal(1_000_000)            # one fixed set of noise draws for every q

print(f"log p(60) = {log_px:.4f}  (grid integral)\n")
print("q(z) = N(m, s^2)     ELBO (draws)   log p - ELBO   KL(q || posterior)   E log p(x|z)   KL(q || prior)")
for m, s in ((2.2, 0.25), (2.276, 0.112), (2.0, 0.5), (2.28, 0.03), (1.0, 0.3), (0.0, 1.0)):
    z = m + s * eps
    logw = log_joint(X, z) - normal_logpdf(z, m, s)
    elbo = logw.mean()
    recon = normal_logpdf(X, A * np.exp(B * z), NOISE).mean()
    kl_prior = float(gaussian_kl_to_standard([m], [s]))
    print(f"N({m:5.3f}, {s:5.3f}^2)     {elbo:10.3f}   {log_px - elbo:10.3f}     {kl_to_posterior(X, m, s):10.3f}"
          f"        {recon:10.3f}     {kl_prior:8.3f}")

m, s = 2.2, 0.25
z = m + s * eps[:5]
logw = log_joint(X, z) - normal_logpdf(z, m, s)
print(f"\nfive draws from N(2.2, 0.25^2): z = {np.round(z, 3)}")
print(f"log w = {np.round(logw, 3)}")
print(f"mean of log w = {logw.mean():.3f}   log of mean w = {np.log(np.exp(logw).mean()):.3f}")
