"""How should the ELBO's mean m change?  Two single-draw estimates of dELBO/dm for the
60-minute commute, with q(z) = N(m, s^2):

  score function:  log p(x, z) * (z - m) / s^2          z ~ q        (uses only the value of log p)
  pathwise:        d log p(x, z) / dz  at z = m + s*eps  eps ~ N(0,1) (uses its slope)

The entropy of q does not depend on m, so both only need the term E_q[log p(x, z)].
Then the same pathwise number from PyTorch's rsample and autograd.
"""
import numpy as np
import torch
from torch.distributions import Normal

from vae_common import A, B, NOISE, kl_to_posterior, log_joint, log_marginal

X, M, S = 60.0, 2.2, 0.25


def dlogjoint_dz(z):
    mean = A * np.exp(B * z)
    return -z + (X - mean) / NOISE ** 2 * B * mean


def elbo(m, s):
    return log_marginal(X) - kl_to_posterior(X, m, s)


exact = (elbo(M + 1e-4, S) - elbo(M - 1e-4, S)) / 2e-4
print(f"q(z) = N({M}, {S}^2); exact dELBO/dm by finite differences on the grid: {exact:.3f}\n")

rng = np.random.default_rng(1)
eps = rng.standard_normal(10_000)
z = M + S * eps
score = log_joint(X, z) * (z - M) / S ** 2
pathwise = dlogjoint_dz(z)
print("10,000 single-draw estimates     mean      standard deviation")
print(f"score function               {score.mean():9.3f}   {score.std():12.3f}")
print(f"pathwise                     {pathwise.mean():9.3f}   {pathwise.std():12.3f}")
ratio = (score.std() / pathwise.std()) ** 2
print(f"variance ratio, score / pathwise: {ratio:.0f}")
print(f"draws the score estimate needs to match one pathwise draw's spread: about {ratio:.0f}")

print("\nD commutes of 60 minutes, one traffic level each, q(z) = N(2.2, 0.25^2) for every level;")
print("estimates of the derivative for the first level's mean only")
print("   D   score sd   pathwise sd   variance ratio")
for d in (1, 10, 100):
    zz = M + S * rng.standard_normal((10_000, d))
    total = log_joint(X, zz).sum(axis=1)                      # log p of all D commutes together
    sc = total * (zz[:, 0] - M) / S ** 2
    pw = dlogjoint_dz(zz[:, 0])
    print(f"{d:4d}   {sc.std():8.1f}   {pw.std():11.1f}   {(sc.std() / pw.std()) ** 2:10.0f}")

print("\nthe first three draws")
for e, a, b in zip(eps[:3], score[:3], pathwise[:3]):
    print(f"  eps = {e:6.3f}  z = {M + S * e:.3f}   score {a:9.3f}   pathwise {b:8.3f}")

# PyTorch: rsample() builds z = m + s * eps inside the graph, so autograd reaches m.
m = torch.tensor(M, dtype=torch.float64, requires_grad=True)
s = torch.tensor(S, dtype=torch.float64)
torch.manual_seed(0)
q = Normal(m, s)
zt = q.rsample()
mean = A * torch.exp(B * zt)
logp = Normal(0.0, 1.0).log_prob(zt) + Normal(mean, NOISE).log_prob(torch.tensor(X, dtype=torch.float64))
logp.backward()
print(f"\nPyTorch rsample: z = {zt.item():.4f}, autograd dlogp/dm = {m.grad.item():.4f},"
      f" formula at the same z = {dlogjoint_dz(zt.item()):.4f}")
with torch.no_grad():
    zs = Normal(m, s).sample()
print(f"sample() instead of rsample(): requires_grad = {zs.requires_grad}")
