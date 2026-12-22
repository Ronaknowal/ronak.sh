"""KL( N(mu, sigma^2) || N(0, 1) ) three ways: the closed form, an average over draws,
and torch.distributions.kl_divergence. Then a two-dimensional code, one term per dimension."""
import numpy as np
import torch
from torch.distributions import Normal, kl_divergence

from vae_common import normal_logpdf


def kl_closed(mu, sigma):
    return 0.5 * (mu ** 2 + sigma ** 2 - 1.0 - np.log(sigma ** 2))


rng = np.random.default_rng(5)
print("   mu   sigma   mu^2   sigma^2-1-log sigma^2   closed form   average over 10^6 draws   torch")
for mu, sigma in ((2.2, 0.25), (0.0, 1.0), (0.0, 0.5), (1.0, 1.0), (0.0, 2.0)):
    z = mu + sigma * rng.standard_normal(1_000_000)
    draws = np.mean(normal_logpdf(z, mu, sigma) - normal_logpdf(z, 0.0, 1.0))
    lib = kl_divergence(Normal(torch.tensor(mu, dtype=torch.float64), torch.tensor(sigma, dtype=torch.float64)),
                        Normal(torch.tensor(0.0, dtype=torch.float64), torch.tensor(1.0, dtype=torch.float64))).item()
    print(f"{mu:5.2f}  {sigma:5.2f}   {mu ** 2:5.3f}   {sigma ** 2 - 1 - np.log(sigma ** 2):10.3f}"
          f"          {kl_closed(mu, sigma):9.4f}      {draws:12.4f}          {lib:9.4f}")

mu = np.array([1.2, -0.1])
log_var = np.array([-1.5, -0.05])
sigma = np.exp(0.5 * log_var)
per_dim = 0.5 * (mu ** 2 + np.exp(log_var) - 1.0 - log_var)
print(f"\ntwo-dimensional code: mu = {mu}, log sigma^2 = {log_var}")
print(f"per dimension: {np.round(per_dim, 4)}   total {per_dim.sum():.4f}")
lib = kl_divergence(Normal(torch.tensor(mu), torch.tensor(sigma)), Normal(torch.zeros(2, dtype=torch.float64), torch.ones(2, dtype=torch.float64)))
print(f"torch, per dimension: {np.round(lib.numpy(), 4)}")
