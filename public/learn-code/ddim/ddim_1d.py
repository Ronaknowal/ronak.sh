"""Fewer steps on the two-bump data. One trained noise predictor (the DDPM lesson's,
read from ../ddpm/ddpm-1d-model.json) and the best possible noise prediction are
each sampled with S evenly spaced steps and three amounts of fresh noise.
Then: the deterministic sampler as a map from starting noise to sample."""
import math

import numpy as np
import torch

import mixture_1d as data
from ddim_core import ddim_sample, load_eps_net, sigma, timesteps
from ddpm_core import Schedule, linear_betas

sched = Schedule(linear_betas(1000))
ab = sched.alpha_bar.numpy()
model = load_eps_net("../ddpm/ddpm-1d-model.json", dim=1, hidden=64, depth=3)


def wasserstein(samples):
    """Mean distance between sorted samples and the data's quantiles (1-D Wasserstein-1)."""
    grid = np.linspace(-4, 4, 40001)
    cdf = np.cumsum(data.density(grid)) * (grid[1] - grid[0])
    q = (np.arange(samples.size) + 0.5) / samples.size
    return np.mean(np.abs(np.sort(samples) - np.interp(q, cdf / cdf[-1], grid)))


def best_sample(x, steps, eta, rng):
    """The same sampler with the best possible noise prediction, in NumPy."""
    for i, t in enumerate(steps):
        prev = steps[i + 1] if i + 1 < len(steps) else 0
        sd = sigma(ab[t], ab[prev], eta) if prev > 0 else 0.0
        eps_hat = data.best_eps(x, ab[t])
        x0_hat = (x - math.sqrt(1 - ab[t]) * eps_hat) / math.sqrt(ab[t])
        x = math.sqrt(ab[prev]) * x0_hat + math.sqrt(1 - ab[prev] - sd**2) * eps_hat
        if sd > 0:
            x = x + sd * rng.standard_normal(x.size)
    return x


n = 20000
x_T = np.random.default_rng(0).standard_normal(n)
print("20,000 samples, all from the same starting noise; W1 = distance to the data (0 is perfect)")
print("                       best possible noise prediction          trained network")
print("   S   eta              share < 0      W1                  share < 0      W1")
for S in (1, 2, 5, 10, 20, 50, 100, 1000):
    steps = timesteps(1000, S)
    for eta in (0.0, 1.0):
        best = best_sample(x_T.copy(), steps, eta, np.random.default_rng(1))
        net = ddim_sample(model, sched, torch.tensor(x_T, dtype=torch.float32)[:, None], steps, eta,
                          generator=torch.Generator().manual_seed(1)).numpy().ravel()
        label = f"{S:4d}   {eta:3.1f}" if eta == 0 else f"       {eta:3.1f}"
        print(f"{label}             {(best < 0).mean():9.3f}   {wasserstein(best):7.4f}"
              f"             {(net < 0).mean():9.3f}   {wasserstein(net):7.4f}")
print(f"data                        {data.WEIGHTS[0]:9.3f}   {0:7.4f}")
held = data.draw(n, np.random.default_rng(2))
print(f"20,000 fresh data points    {(held < 0).mean():9.3f}   {wasserstein(held):7.4f}")

# With eta = 0 every sample is a function of its starting value. In one dimension the exact
# flow keeps points in order, so it must send the i-th quantile of the start to the i-th
# quantile of the data: x_0 = F_data^-1(F_T(x_T)).
grid = np.linspace(-4, 4, 80001)
cdf = np.cumsum(data.density(grid)) * (grid[1] - grid[0])
m, v = data.noisy_parts(ab[1000])
erf = np.vectorize(math.erf)
starts = np.linspace(-3, 3, 13)
cdf_T = (data.WEIGHTS * 0.5 * (1 + erf((starts[:, None] - m) / np.sqrt(2 * v)))).sum(-1)
quantile_map = np.interp(cdf_T, cdf / cdf[-1], grid)
print("\nstarting value x_T:    " + " ".join(f"{s:6.1f}" for s in starts))
print("quantile map:          " + " ".join(f"{q:6.3f}" for q in quantile_map))
for S in (1000, 100, 10):
    out = best_sample(starts.copy(), timesteps(1000, S), 0.0, None)
    print(f"eta = 0, S = {S:<4}      " + " ".join(f"{q:6.3f}" for q in out)
          + f"   largest gap {np.abs(out - quantile_map).max():.4f}")
