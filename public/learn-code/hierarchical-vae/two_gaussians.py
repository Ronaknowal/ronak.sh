"""The three pieces of Gaussian arithmetic that conditional and hierarchical VAEs add to the VAE lesson.

1. The KL between two normal distributions, when the prior is no longer N(0, 1).
2. The ladder VAE's precision-weighted merge of a bottom-up estimate with a top-down prior.
3. NVAE's residual form of the posterior, whose KL depends only on the relative shift and scale.

Each closed form is checked against an average over a million draws and against PyTorch.
"""
import math

import numpy as np
import torch
from torch.distributions import Normal, kl_divergence

from hvae_common import gaussian_kl, normal_logpdf

rng = np.random.default_rng(0)


def kl_by_draws(m1, s1, m2, s2, n=1_000_000):
    z = m1 + s1 * rng.standard_normal(n)
    return float(np.mean(normal_logpdf(z, m1, s1) - normal_logpdf(z, m2, s2)))


def torch_kl(m1, s1, m2, s2):
    return kl_divergence(Normal(torch.tensor(m1), torch.tensor(s1)), Normal(torch.tensor(m2), torch.tensor(s2))).item()


print("1. KL( N(m1, s1^2) || N(m2, s2^2) ) = log(s2/s1) + (s1^2 + (m1 - m2)^2) / (2 s2^2) - 1/2")
print("   q              prior            closed form   1e6 draws   torch")
for (m1, s1), (m2, s2) in (((1.2, 0.3), (0.0, 1.0)), ((1.2, 0.3), (1.0, 0.5)), ((1.2, 0.3), (1.2, 0.3))):
    print(f"   N({m1}, {s1}^2)   N({m2}, {s2}^2)     {gaussian_kl(m1, s1, m2, s2):8.4f}    {kl_by_draws(m1, s1, m2, s2):8.4f}   {torch_kl(m1, s1, m2, s2):8.4f}")

print("\n2. Precision-weighted merge (ladder VAE): prior from the layer above, estimate from the data below")
mp, sp = 0.8, 0.6            # top-down prior p(z2 | z1)
mh, sh = -0.4, 0.3           # bottom-up estimate (m_hat, s_hat)
prec = 1 / sh ** 2 + 1 / sp ** 2
sq = prec ** -0.5
mq = (mh / sh ** 2 + mp / sp ** 2) / prec
print(f"   precisions: estimate 1/{sh}^2 = {1 / sh ** 2:.3f}, prior 1/{sp}^2 = {1 / sp ** 2:.3f}, sum {prec:.3f}")
print(f"   merged q = N({mq:.4f}, {sq:.4f}^2): mean pulled {abs(mq - mh) / abs(mp - mh):.1%} of the way from the estimate to the prior")
# the merge is the normalised product of the two densities: check on a grid
z = np.linspace(-4, 4, 160_001)
prod = np.exp(normal_logpdf(z, mh, sh) + normal_logpdf(z, mp, sp))
prod /= prod.sum() * (z[1] - z[0])
grid_mean = float((z * prod).sum() * (z[1] - z[0]))
grid_sd = math.sqrt(float(((z - grid_mean) ** 2 * prod).sum() * (z[1] - z[0])))
print(f"   product of the two densities on a grid: mean {grid_mean:.4f}, sd {grid_sd:.4f}")
print(f"   KL(merged q || prior) = {gaussian_kl(mq, sq, mp, sp):.4f};  KL(estimate alone || prior) = {gaussian_kl(mh, sh, mp, sp):.4f}")

print("\n3. Residual posterior (NVAE): q = N(mu_p + dmu, (s_p * dsig)^2)")
print("   KL = (dmu^2 / s_p^2 + dsig^2 - log dsig^2 - 1) / 2, whatever mu_p is")
for mu_p, s_p, dmu, dsig in ((0.0, 1.0, 0.5, 0.8), (3.0, 1.0, 0.5, 0.8), (3.0, 0.25, 0.5, 0.8), (-2.0, 0.25, 0.125, 0.8)):
    residual = 0.5 * (dmu ** 2 / s_p ** 2 + dsig ** 2 - math.log(dsig ** 2) - 1)
    general = gaussian_kl(mu_p + dmu, s_p * dsig, mu_p, s_p)
    print(f"   mu_p {mu_p:5.1f}  s_p {s_p:4.2f}  dmu {dmu:5.3f}  dsig {dsig}:  residual form {residual:.4f}   general form {general:.4f}")
