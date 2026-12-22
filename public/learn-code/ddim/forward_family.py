"""Two ways to turn the two-bump data into noise that agree at every single step.

DDPM's forward chain adds fresh noise at each of its 1,000 steps. The other process
draws x_T from q(x_T | x_0) and then walks down with
    x_{t-1} = sqrt(ab_{t-1}) x_0 + sqrt(1 - ab_{t-1} - sigma_t^2) eps_t + sigma_t z,
where eps_t = (x_t - sqrt(ab_t) x_0) / sqrt(1 - ab_t) is the noise already in x_t.
With sigma_t = 0 it reuses one noise draw for the whole path.
"""
import math

import numpy as np

import mixture_1d as data
from ddim_core import sigma
from ddpm_core import Schedule, linear_betas

sched = Schedule(linear_betas(1000))
ab, beta = sched.alpha_bar.numpy(), sched.beta.numpy()
rng = np.random.default_rng(0)
x0 = data.draw(200_000, rng)
looks = (100, 250, 400, 500, 750)


def markov_chain():
    """DDPM: x_t = sqrt(1 - beta_t) x_{t-1} + sqrt(beta_t) z, one step at a time upwards."""
    x, kept = x0.copy(), {}
    for t in range(1, 1001):
        x = math.sqrt(1 - beta[t]) * x + math.sqrt(beta[t]) * rng.standard_normal(x.size)
        if t in looks:
            kept[t] = x
    return kept


def downward_family(eta):
    """The non-Markovian process: x_T first, then each x_{t-1} from x_t and x_0."""
    x = math.sqrt(ab[1000]) * x0 + math.sqrt(1 - ab[1000]) * rng.standard_normal(x0.size)
    kept = {}
    for t in range(1000, 1, -1):
        sd = sigma(ab[t], ab[t - 1], eta)
        eps_t = (x - math.sqrt(ab[t]) * x0) / math.sqrt(1 - ab[t])
        x = math.sqrt(ab[t - 1]) * x0 + math.sqrt(1 - ab[t - 1] - sd**2) * eps_t + sd * rng.standard_normal(x.size)
        if t - 1 in looks:
            kept[t - 1] = x
    return kept


runs = {"DDPM chain": markov_chain(), "family, eta = 1": downward_family(1.0), "family, eta = 0": downward_family(0.0)}
print("mean / variance of x_t over 200,000 data points (the shortcut predicts the last column)")
print("   t   " + "   ".join(f"{name:>16}" for name in runs) + "          shortcut")
for t in looks:
    m, v = data.noisy_parts(ab[t])
    mean = (data.WEIGHTS * m).sum()
    var = (data.WEIGHTS * (v + m**2)).sum() - mean**2
    cells = "   ".join(f"{k[t].mean():7.4f} / {k[t].var():6.4f}" for k in runs.values())
    print(f"{t:4d}   {cells}   {mean:7.4f} / {var:6.4f}")

print("\nhow the noise of one path at step 400 relates to its noise at step 500")
for name, kept in runs.items():
    e400 = (kept[400] - math.sqrt(ab[400]) * x0) / math.sqrt(1 - ab[400])
    e500 = (kept[500] - math.sqrt(ab[500]) * x0) / math.sqrt(1 - ab[500])
    print(f"  {name:<16} correlation {np.corrcoef(e400, e500)[0, 1]:.4f}")
